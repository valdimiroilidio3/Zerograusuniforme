import { NextResponse } from "next/server";
import sharp from "sharp";
import type { Metadata } from "sharp";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { currentSession, guardMutation } from "@/lib/server/session";
import { UPLOAD_POLICY } from "@/lib/constants";
import { audit } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");
const PUBLIC_PREFIX = "/api/uploads";

/**
 * Secure image ingestion.
 *
 * 1. Type is sniffed from the file's magic bytes via sharp — the client-supplied
 *    Content-Type and filename are never trusted.
 * 2. Size is capped BEFORE decoding.
 * 3. The file is fully re-encoded to WebP, which strips EXIF (incl. GPS),
 *    neutralises embedded payloads, and normalises orientation.
 * 4. Filenames are generated server-side (random hex) — no path traversal, no
 *    spaces, no user-controlled extensions.
 * 5. Blur placeholder + dimensions are computed at ingestion time so the
 *    storefront can render without layout shift.
 */
export async function POST(request: Request) {
  const session = await currentSession();
  const guard = guardMutation(request, session);
  if (!guard.ok) {
    return NextResponse.json({ error: guard.message }, { status: guard.status });
  }

  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Formulário inválido." }, { status: 400 });

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Nenhum ficheiro recebido." }, { status: 400 });
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "O ficheiro está vazio." }, { status: 400 });
  }
  if (file.size > UPLOAD_POLICY.maxBytes) {
    return NextResponse.json(
      { error: `Imagem demasiado grande (máx. ${Math.round(UPLOAD_POLICY.maxBytes / 1024 / 1024)} MB).` },
      { status: 413 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  let pipeline: ReturnType<typeof sharp>;
  let metadata: Metadata;
  try {
    // sharp's constructor validates that the bytes really are an image.
    pipeline = sharp(buffer, { failOn: "error", limitInputPixels: 80_000_000 });
    metadata = await pipeline.metadata();
  } catch {
    return NextResponse.json({ error: "O ficheiro não é uma imagem válida." }, { status: 415 });
  }

  const detected = metadata.format;
  const allowed = ["jpeg", "png", "webp", "avif"];
  if (!detected || !allowed.includes(detected)) {
    return NextResponse.json(
      { error: `Formato não suportado. Utilize ${UPLOAD_POLICY.typesLabel}.` },
      { status: 415 },
    );
  }

  const id = crypto.randomBytes(10).toString("hex");
  const filename = `${id}.webp`;
  const target = path.join(UPLOAD_DIR, filename);

  await fs.mkdir(UPLOAD_DIR, { recursive: true });

  try {
    const output = await pipeline
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84, effort: 4 })
      .toBuffer({ resolveWithObject: true });

    await fs.writeFile(target, output.data);

    const placeholder = await sharp(output.data)
      .resize({ width: 16 })
      .blur(1.2)
      .webp({ quality: 30 })
      .toBuffer();

    audit({
      actorId: guard.session?.adminId,
      actorName: guard.session?.displayName ?? "admin",
      action: "upload",
      entity: "image",
      entityId: filename,
      detail: `${detected} → webp ${output.info.width}×${output.info.height}`,
    });

    return NextResponse.json({
      imageUrl: `${PUBLIC_PREFIX}/${filename}`,
      width: output.info.width,
      height: output.info.height,
      blurData: `data:image/webp;base64,${placeholder.toString("base64")}`,
      originalFormat: detected,
    });
  } catch {
    return NextResponse.json({ error: "Não foi possível processar a imagem." }, { status: 500 });
  }
}
