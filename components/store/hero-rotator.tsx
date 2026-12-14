"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";

/**
 * Hero image rotator.
 *
 * Three photographs, advancing on a slow timer, with the first frame rendered
 * eagerly so it stays the LCP element and is never delayed by hydration.
 *
 * Why a timer and not a JavaScript carousel with transitions: each frame is a
 * pre-built AVIF/WebP that the browser can cache, so a cross-fade is a single
 * opacity change with no layout work. The rotation pauses when the tab is
 * hidden, stops entirely under `prefers-reduced-motion`, and can be driven
 * manually — a moving hero is decoration, never the only way to see the images.
 */
export function HeroRotator({
  images,
  index,
  onIndexChange,
  intervalMs = 6500,
  paused = false,
}: {
  images: { base: string; poster: string; alt: string }[];
  /**
   * Controlled by the parent so its frame indicators and the visible
   * photograph can never disagree — a rotator with private state would need
   * a second channel to accept a manual choice, and the timer would win.
   */
  index: number;
  onIndexChange: (index: number) => void;
  intervalMs?: number;
  /**
   * Stops the rotation. The parent sets this when the shopper picks a frame
   * themselves — otherwise the timer overwrites their choice a second later.
   */
  paused?: boolean;
}) {
  const [reduced, setReduced] = useState(false);
  const tabHidden = useRef(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      tabHidden.current = document.visibilityState === "hidden";
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (reduced || paused || images.length < 2) return;
    const id = window.setInterval(() => {
      if (tabHidden.current) return;
      onIndexChange((index + 1) % images.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [reduced, paused, images.length, intervalMs, index, onIndexChange]);

  if (images.length === 0) return null;

  return (
    <>
      {images.map((image, i) => (
        <div
          key={image.base}
          aria-hidden={i !== index}
          className={clsx(
            "absolute inset-0 transition-opacity duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
            i === index ? "opacity-100" : "opacity-0",
          )}
        >
          <picture>
            <source
              type="image/avif"
              srcSet={`${image.base}-960.avif 960w, ${image.base}-1600.avif 1600w, ${image.base}-2400.avif 2400w`}
              sizes="100vw"
            />
            <source
              type="image/webp"
              srcSet={`${image.base}-960.webp 960w, ${image.base}-1600.webp 1600w, ${image.base}-2400.webp 2400w`}
              sizes="100vw"
            />
            <img
              src={image.poster}
              alt={i === 0 ? image.alt : ""}
              width={1600}
              height={900}
              // Only the first frame competes for bandwidth at load; the rest
              // are lazy so a phone on data does not fetch three heroes.
              fetchPriority={i === 0 ? "high" : "low"}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[68%_center] sm:object-center"
            />
          </picture>
        </div>
      ))}
    </>
  );
}
