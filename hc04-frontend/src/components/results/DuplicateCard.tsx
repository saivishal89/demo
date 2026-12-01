import { Copy, Languages, Stethoscope } from "lucide-react";

import { SeverityBadge } from "@/components/SeverityBadge";
import { getRiskVisualStyle } from "@/lib/severity";
import type { DuplicateAlertOut } from "@/types/api";

interface DuplicateCardProps {
  duplicate: DuplicateAlertOut;
}

export function DuplicateCard({ duplicate }: DuplicateCardProps) {
  const style = getRiskVisualStyle(duplicate.color, duplicate.severity);

  return (
    <article
      className={`rounded-2xl border ${style.cardBorder} bg-white p-5 shadow-sm space-y-3`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge
            severity={duplicate.severity}
            label={duplicate.severity_label}
            color={duplicate.color}
          />
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-900 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-md">
            <Copy className="h-3.5 w-3.5" />
            Possible Duplicate Ingredient
          </span>
        </div>
        <span className="font-mono text-xs text-slate-500">
          {duplicate.alert_id}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-500 font-medium">Medicines involved:</span>
        {duplicate.medications_involved.map((med) => (
          <span
            key={med}
            className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-800 font-semibold"
          >
            {med}
          </span>
        ))}
        <span className="text-slate-400">·</span>
        <span className="text-slate-500 font-medium">Shared ingredient:</span>
        {duplicate.shared_ingredients.map((ing) => (
          <span
            key={ing}
            className="px-2.5 py-0.5 rounded-md bg-orange-100 text-orange-900 font-mono font-semibold"
          >
            {ing}
          </span>
        ))}
      </div>

      <p className="text-sm text-slate-800 leading-relaxed">
        {duplicate.plain_explanation}
      </p>

      {duplicate.localized_explanation && (
        <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-3 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-800">
            <Languages className="h-3.5 w-3.5" />
            Explanation in Your Selected Language
          </div>
          <p className="text-xs sm:text-sm text-teal-950">
            {duplicate.localized_explanation}
          </p>
        </div>
      )}

      <div className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
        <Stethoscope className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
        <span>{duplicate.recommendation}</span>
      </div>
    </article>
  );
}
