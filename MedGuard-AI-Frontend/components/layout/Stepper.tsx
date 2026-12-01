"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Check, ClipboardList, FileUp, LayoutDashboard, Pill, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { href: "/patient", label: "Patient", icon: UserRound },
  { href: "/medications", label: "Medications", icon: Pill },
  { href: "/upload", label: "Prescription", icon: FileUp },
  { href: "/analysis", label: "Analysis", icon: Activity },
  { href: "/results", label: "Results", icon: LayoutDashboard },
  { href: "/report", label: "Report", icon: ClipboardList },
];

export function Stepper() {
  const pathname = usePathname();
  const found = STEPS.findIndex((s) => pathname.startsWith(s.href));
  const current = found === -1 ? 0 : found;
  const step = STEPS[current];

  return (
    <nav aria-label="Progress" className="border-b border-ink-200/70 bg-white/70 print:hidden">
      <div className="container-page py-4">
        <div className="md:hidden">
          <p className="text-sm text-ink-600">
            Step {current + 1} of {STEPS.length}: <span className="font-semibold text-ink-900">{step?.label}</span>
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100">
            <div className="h-full rounded-full bg-brand-600 transition-all duration-500" style={{ width: `${((current + 1) / STEPS.length) * 100}%` }} />
          </div>
        </div>
        <ol className="hidden items-center md:flex">
          {STEPS.map((s, i) => {
            const done = i < current;
            const active = i === current;
            const Icon = s.icon;
            const linkable = done && s.href !== "/analysis";
            const inner = (
              <>
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-xs transition-colors",
                    done && "bg-brand-700 text-white",
                    active && "bg-brand-50 text-brand-800 ring-2 ring-brand-600",
                    !done && !active && "bg-ink-100 text-ink-400",
                  )}
                >
                  {done ? <Check className="h-4 w-4" aria-hidden /> : <Icon className="h-4 w-4" aria-hidden />}
                </span>
                <span className={cn("text-sm font-medium", active ? "text-ink-950" : done ? "text-ink-700" : "text-ink-400")}>{s.label}</span>
              </>
            );
            return (
              <li key={s.href} className="flex flex-1 items-center last:flex-none" aria-current={active ? "step" : undefined}>
                {linkable ? (
                  <Link href={s.href} className="flex items-center gap-2.5 rounded-lg hover:opacity-80">{inner}</Link>
                ) : (
                  <span className="flex items-center gap-2.5">{inner}</span>
                )}
                {i < STEPS.length - 1 && <span className={cn("mx-3 h-px flex-1", done ? "bg-brand-600" : "bg-ink-200")} aria-hidden />}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
