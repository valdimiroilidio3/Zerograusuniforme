"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Crosshair } from "@/components/ui/marks";

/**
 * Progressive 3D stage.
 *
 * The WebGL bundle is fetched only when ALL of these hold:
 *   • viewport >= 1024px
 *   • the OS does not request reduced motion
 *   • the device is not in save-data mode and has >= 4 logical cores
 *   • the hero is still on screen
 *
 * Until then (and forever on unsupported devices) the static composition shown
 * here is the hero — it is designed as a finished layout, not a loading state.
 * `next/dynamic` is called once at module scope so the chunk is shared.
 */
const HeroScene = dynamic(() => import("./hero-scene"), {
  ssr: false,
  loading: () => null,
});

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

export function HeroStage() {
  const [enabled, setEnabled] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData;
    const cores = navigator.hardwareConcurrency ?? 4;
    const wide = window.matchMedia("(min-width: 1024px)");

    const decide = () => {
      setEnabled(
        wide.matches && !reduce.matches && !saveData && cores >= 4 && supportsWebGL(),
      );
    };
    decide();
    wide.addEventListener("change", decide);
    reduce.addEventListener("change", decide);
    return () => {
      wide.removeEventListener("change", decide);
      reduce.removeEventListener("change", decide);
    };
  }, []);

  // Only render the canvas while the hero is in view.
  useEffect(() => {
    if (!enabled || !hostRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setMounted(entry.isIntersecting),
      { rootMargin: "120px" },
    );
    observer.observe(hostRef.current);
    return () => observer.disconnect();
  }, [enabled]);

  return (
    <div ref={hostRef} className="absolute inset-0" aria-hidden>
      {/*
        Static composition: always painted, hidden only when WebGL takes over.
        On large screens the specimen shifts right of centre so the headline
        keeps a clear field on the left; on small screens it settles behind the
        type, which is what the darker overlay is tuned for.
      */}
      <div
        className="absolute inset-0 grid place-items-center transition-opacity duration-700 lg:place-items-center lg:[justify-items:end] lg:pr-[6%] xl:pr-[10%]"
        style={{ opacity: enabled && mounted ? 0 : 1 }}
      >
        <StaticSpecimen />
      </div>
      {enabled && mounted && <HeroScene />}
    </div>
  );
}

/**
 * The no-WebGL specimen: a precise SVG engraving of the same object, so the
 * art direction survives on low-end phones, in reduced-motion mode, and when
 * WebGL is blocked.
 */
function StaticSpecimen() {
  return (
    <div className="relative h-[min(70vh,700px)] w-[min(86vw,560px)]">
      <div className="absolute inset-0 rounded-[2px] border border-bone/12 bg-[radial-gradient(circle_at_50%_35%,rgba(169,216,255,0.10),transparent_62%)]" />
      <svg viewBox="0 0 400 520" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#cfdae3" stopOpacity="0.16" />
            <stop offset="0.5" stopColor="#8ea6b8" stopOpacity="0.06" />
            <stop offset="1" stopColor="#dfe8ef" stopOpacity="0.13" />
          </linearGradient>
          <linearGradient id="edge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3f7fa" stopOpacity="0.55" />
            <stop offset="1" stopColor="#6d7c89" stopOpacity="0.18" />
          </linearGradient>
        </defs>

        <rect x="62" y="42" width="276" height="376" fill="url(#glass)" stroke="url(#edge)" strokeWidth="1" />
        <rect x="56" y="36" width="288" height="388" fill="none" stroke="#ffffff" strokeOpacity="0.07" />

        <g stroke="#e9eef4" strokeOpacity="0.6" fill="none">
          <circle cx="200" cy="230" r="62" strokeWidth="1.6" />
          <circle cx="200" cy="230" r="40" stroke="#a9d8ff" strokeOpacity="0.75" strokeWidth="0.9" />
        </g>
        <g stroke="#dbe4ea" strokeOpacity="0.35">
          {Array.from({ length: 36 }).map((_, i) => {
            const angle = (i / 36) * Math.PI * 2;
            const long = i % 9 === 0;
            const r1 = 74;
            const r2 = long ? 88 : 82;
            return (
              <line
                key={i}
                x1={200 + Math.cos(angle) * r1}
                y1={230 + Math.sin(angle) * r1}
                x2={200 + Math.cos(angle) * r2}
                y2={230 + Math.sin(angle) * r2}
                strokeWidth={long ? 1.2 : 0.6}
              />
            );
          })}
        </g>

        <line x1="200" y1="30" x2="200" y2="418" stroke="#ffffff" strokeOpacity="0.06" />
        <line x1="50" y1="230" x2="350" y2="230" stroke="#ffffff" strokeOpacity="0.06" />

        <ellipse cx="200" cy="452" rx="96" ry="12" fill="#0b0c0f" stroke="#ffffff" strokeOpacity="0.1" />
        <rect x="198" y="420" width="4" height="32" fill="#2b3037" />
      </svg>

      <div className="absolute inset-x-0 top-8 flex justify-center">
        <Crosshair className="text-ice/50" />
      </div>
    </div>
  );
}
