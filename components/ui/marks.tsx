import { clsx } from "clsx";

/**
 * ZERO GRAUS® wordmark.
 *
 * The "0°" glyph is drawn as an SVG-free typographic composite so it scales
 * with the text, works with any font-weight, and needs no image request.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={clsx("inline-flex items-baseline gap-[0.14em]", className)}>
      <span className="font-display uppercase leading-none tracking-[-0.03em]">Zero</span>
      <span className="font-display uppercase leading-none tracking-[-0.03em]">Graus</span>
      <span
        aria-hidden
        className="technical relative -top-[0.62em] text-[0.42em] leading-none text-ice"
      >
        0°
      </span>
      <span className="sr-only"> ZERO GRAUS</span>
    </span>
  );
}

/** Registration crosshair borrowed from pattern-cutting marks. */
export function Crosshair({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={clsx("h-3 w-3", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M12 0v24M0 12h24" />
      <circle cx="12" cy="12" r="3.2" />
    </svg>
  );
}

export function ArrowRight({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      className={clsx("h-4 w-4", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="square"
    >
      <path d="M2 10h15M12 5l5 5-5 5" />
    </svg>
  );
}

export function ArrowDown({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      className={clsx("h-4 w-4", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="square"
    >
      <path d="M10 2v15M5 12l5 5 5-5" />
    </svg>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={clsx("h-4 w-4", className)} fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91C21.95 6.45 17.5 2 12.04 2Zm5.8 14.03c-.24.68-1.4 1.3-1.93 1.35-.53.05-1.03.24-3.47-.72-2.94-1.16-4.79-4.2-4.93-4.4-.15-.2-1.18-1.57-1.18-3 0-1.42.74-2.12 1-2.41.26-.3.57-.37.76-.37.19 0 .38 0 .55.01.18.01.41-.07.64.49.24.58.81 1.99.88 2.13.07.15.12.32.02.51-.1.2-.15.32-.29.49-.15.17-.31.39-.44.52-.15.14-.3.3-.13.59.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.2.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.68.79 1.97.94.29.15.48.22.55.34.07.13.07.75-.17 1.43Z" />
    </svg>
  );
}

export function BagIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={clsx("h-5 w-5", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    >
      <path d="M4.5 7.5h15l-1 13h-13l-1-13Z" />
      <path d="M8.5 7.5V6a3.5 3.5 0 0 1 7 0v1.5" />
    </svg>
  );
}

export function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={clsx("h-4 w-4", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

export function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={clsx("h-4 w-4", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  );
}
