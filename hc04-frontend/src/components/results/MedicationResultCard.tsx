import { CheckCircle2, Clock, HelpCircle } from "lucide-react";

import type { AnalyzedMedication } from "@/types/api";

interface MedicationResultCardProps {
  medication: AnalyzedMedication;
}

export function MedicationResultCard({ medication }: MedicationResultCardProps) {
  const isMatched = medication.match_status === "matched";
  const confidencePct = Math.round(medication.confidence * 100);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900 text-sm sm:text-base">
            {medication.input_name}
          </h3>
          <p className="text-xs text-slate-600">
            {isMatched
              ? `Generic: ${medication.generic_name ?? "N/A"}`
              : "Could not be confidently matched"}
          </p>
        </div>

        {isMatched ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200 shrink-0">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Matched ({confidencePct}%)
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300 shrink-0">
            <HelpCircle className="h-3.5 w-3.5" />
            Unmatched
          </span>
        )}
      </div>

      {medication.active_ingredients.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-500">
            Active ingredients:
          </span>
          {medication.active_ingredients.map((ing) => (
            <span
              key={ing}
              className="px-2 py-0.5 rounded bg-sky-50 text-sky-900 border border-sky-200 font-mono text-[11px] font-medium"
            >
              {ing}
            </span>
          ))}
        </div>
      )}

      {(medication.strength ||
        medication.dose ||
        medication.frequency ||
        medication.route) && (
        <p className="text-xs text-slate-500 pt-1 border-t border-slate-100">
          {[
            medication.strength,
            medication.dose,
            medication.frequency,
            medication.route,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}

      {medication.localized_instruction && (
        <div className="rounded-xl border border-teal-200 bg-teal-50/60 px-3 py-2 flex items-start gap-2 text-xs text-teal-950">
          <Clock className="h-3.5 w-3.5 text-teal-700 shrink-0 mt-0.5" />
          <span>{medication.localized_instruction}</span>
        </div>
      )}
    </div>
  );
}
