import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 rounded-md" aria-label="MedGuard AI home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
        <ShieldCheck className="h-5 w-5" aria-hidden />
      </span>
      <span className={`text-lg font-semibold tracking-tight ${light ? "text-white" : "text-ink-950"}`}>
        MedGuard <span className="font-normal text-brand-600">AI</span>
      </span>
    </Link>
  );
}
