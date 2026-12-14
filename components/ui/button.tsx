import Link from "next/link";
import { clsx } from "clsx";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "signal";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 font-medium tracking-[-0.01em] transition-[background-color,color,border-color,transform,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] disabled:cursor-not-allowed disabled:opacity-45 active:translate-y-[0.5px] select-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-bone text-ink hover:bg-white border border-transparent focus-visible:bg-white",
  secondary:
    "border border-bone/25 text-bone hover:border-bone/60 hover:bg-bone/[0.06]",
  ghost: "text-bone/80 hover:text-bone hover:bg-bone/[0.06] border border-transparent",
  danger:
    "border border-ember/45 text-ember hover:bg-ember/10 hover:border-ember/70",
  /*
   * Signal green: the one saturated action colour. Ink text on it, never the
   * reverse — green type on a dark ground would fail contrast, so it is only
   * ever a fill.
   */
  signal:
    "bg-signal text-signal-ink hover:bg-signal/90 border border-transparent",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-[0.8125rem] rounded-xs",
  md: "h-11 px-5 text-sm rounded-sm",
  lg: "h-[52px] px-7 text-[0.9375rem] rounded-sm",
};

export interface ButtonStyleProps {
  variant?: Variant;
  size?: Size;
  block?: boolean;
}

export function buttonClass({ variant = "primary", size = "md", block }: ButtonStyleProps = {}) {
  return clsx(base, variants[variant], sizes[size], block && "w-full");
}

export function Button({
  variant,
  size,
  block,
  className,
  children,
  ...rest
}: ComponentProps<"button"> & ButtonStyleProps) {
  return (
    <button className={clsx(buttonClass({ variant, size, block }), className)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  block,
  className,
  children,
  ...rest
}: ComponentProps<typeof Link> & ButtonStyleProps & { children: ReactNode }) {
  return (
    <Link className={clsx(buttonClass({ variant, size, block }), className)} {...rest}>
      {children}
    </Link>
  );
}
