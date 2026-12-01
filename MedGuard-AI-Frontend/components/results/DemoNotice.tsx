import { FlaskConical } from "lucide-react";
import { DEMO_LABEL } from "@/lib/config";

export function DemoNotice() {
  return (
    <div role="note" className="flex items-center gap-3 rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950">
      <FlaskConical className="h-5 w-5 shrink-0" aria-hidden />
      {DEMO_LABEL}
    </div>
  );
}
