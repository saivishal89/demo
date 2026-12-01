import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-ink-200/80 bg-white shadow-[0_1px_2px_rgba(12,18,27,0.04)] print:shadow-none", className)}>
      {children}
    </div>
  );
}

export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <header className="mb-8 max-w-2xl">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">{title}</h1>
      {description && <p className="mt-3 text-base leading-relaxed text-ink-600">{description}</p>}
    </header>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-xl bg-ink-100", className)} aria-hidden>
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/70 to-transparent" />
    </div>
  );
}
