import { clsx } from "clsx";
import type { ComponentProps, ReactNode } from "react";

export const inputClass =
  "w-full rounded-sm border border-bone/15 bg-white/[0.03] px-3.5 py-2.5 text-sm text-bone placeholder:text-smoke/70 transition-colors hover:border-bone/25 focus:border-ice/60 focus:bg-white/[0.05] focus:outline-none";

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="label flex items-center gap-1 !text-[0.65rem]">
        {label}
        {required && <span aria-hidden className="text-ice">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${htmlFor}-hint`} className="text-xs leading-snug text-smoke">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${htmlFor}-error`} role="alert" className="text-xs leading-snug text-ember">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextInput({ className, ...rest }: ComponentProps<"input">) {
  return <input className={clsx(inputClass, className)} {...rest} />;
}

export function TextArea({ className, ...rest }: ComponentProps<"textarea">) {
  return <textarea className={clsx(inputClass, "min-h-24 resize-y", className)} {...rest} />;
}

export function Select({ className, children, ...rest }: ComponentProps<"select">) {
  return (
    <select className={clsx(inputClass, "appearance-none bg-[#101013]", className)} {...rest}>
      {children}
    </select>
  );
}
