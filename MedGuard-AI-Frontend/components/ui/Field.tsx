import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const inputClass = (invalid?: boolean) =>
  cn(
    "block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-ink-900 shadow-sm transition placeholder:text-ink-400 focus:outline-none focus:ring-4",
    invalid ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100" : "border-ink-200 focus:border-brand-500 focus:ring-brand-100",
  );

export function ariaFor(id: string, hasHint: boolean, error?: string) {
  const ids = [hasHint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ");
  return { "aria-invalid": error ? true : undefined, "aria-describedby": ids || undefined } as const;
}

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}

export function Field({ id, label, hint, error, required, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-800">
        {label}
        {required ? <span className="ml-0.5 text-rose-600" aria-hidden>*</span> : <span className="ml-1.5 text-xs font-normal text-ink-400">(optional)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink-500">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
