import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");

/**
 * Serves uploaded commercial photography.
 *
 * Uploads live outside /public so that a mis-signed image can never be served
 * as an executable page, and so the filesystem stays writable at runtime on
 * hosts with read-only public dirs. The filename is strictly validated (no
 * traversal) and only whitelisted extensions are returned.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;

  // Strict allowlist: lowercase alphanumerics and hyphens, followed by a known
  // image extension. This rejects every traversal form (dots, slashes, encoded
  // separators arrive already decoded OR are rejected by the character class)
  // and any attempt to serve an executable or script extension.
  if (!/^[a-z0-9][a-z0-9-]{0,79}\.(webp|jpg|jpeg|png|avif)$/i.test(file)) {
    return new NextResponse("Not found", { status: 404 });
  }
  if (file.includes("..") || file.includes("/") || file.includes("\\")) {
    return new NextResponse("Not found", { status: 404 });
  }

  const fullPath = path.join(UPLOAD_DIR, path.basename(file));
  if (!fullPath.startsWith(UPLOAD_DIR + path.sep)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const data = await fs.readFile(fullPath);
    const type = file.toLowerCase().endsWith(".webp")
      ? "image/webp"
      : file.toLowerCase().endsWith(".png")
        ? "image/png"
        : file.toLowerCase().endsWith(".avif")
          ? "image/avif"
          : "image/jpeg";

    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
