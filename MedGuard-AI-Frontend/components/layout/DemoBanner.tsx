import { FlaskConical } from "lucide-react";
import { DEMO_LABEL, USE_MOCK } from "@/lib/config";

export function DemoBanner() {
  if (!USE_MOCK) return null;
  return (
    <div className="bg-amber-100 text-amber-950 print:hidden" role="note">
      <div className="container-page flex items-center justify-center gap-2 py-1.5 text-center text-xs font-semibold">
        <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden />
        <span>{DEMO_LABEL}</span>
      </div>
    </div>
  );
}
