import { Pill } from "lucide-react";
import type { DuplicateAlert, InteractionAlert, Medication, MedicationResult } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SEVERITY_ACCENT, SeverityBadge } from "./SeverityBadge";

export function AlertCard({ alert, medications }: { alert: InteractionAlert | DuplicateAlert; medications: Array<MedicationResult | Medication> }) {
  const names = alert.medicationIds.map((id) => {
    const m = medications.find((x) => x.id === id);
    return m ? ("inputName" in m ? m.inputName : m.name) : "Unknown medication";
  });
  const recommendation = "recommendation" in alert ? alert.recommendation : undefined;

  return (
    <article className={cn("break-inside-avoid rounded-xl border border-l-4 border-ink-200 bg-white p-5", SEVERITY_ACCENT[alert.severity])}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="text-base font-semibold text-ink-900">{alert.title}</h3>
        <SeverityBadge severity={alert.severity} prefix="Severity" />
      </div>
      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Medications involved">
        {names.map((n, i) => (
          <li key={`${n}-${i}`} className="inline-flex items-center gap-1.5 rounded-full bg-ink-100 px-2.5 py-1 text-xs font-medium text-ink-700">
            <Pill className="h-3 w-3" aria-hidden /> {n}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm leading-relaxed text-ink-700">{alert.description}</p>
      {recommendation && (
        <p className="mt-3 rounded-lg bg-ink-50 p-3 text-sm leading-relaxed text-ink-700">
          <span className="font-medium text-ink-900">Recommendation: </span>
          {recommendation}
        </p>
      )}
    </article>
  );
}
