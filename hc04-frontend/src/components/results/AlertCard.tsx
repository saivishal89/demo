"use client";

import { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, Languages, Stethoscope } from "lucide-react";

import { SeverityBadge } from "@/components/SeverityBadge";
import { getRiskVisualStyle } from "@/lib/severity";
import type { SafetyAlertOut } from "@/types/api";

interface AlertCardProps {
  alert: SafetyAlertOut;
  defaultExpanded?: boolean;
}

export function AlertCard({ alert, defaultExpanded = true }: AlertCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const style = getRiskVisualStyle(alert.color, alert.severity);

  return (
    <article
      className={`rounded-2xl border ${style.cardBorder} ${style.cardBg} bg-white shadow-sm overflow-hidden transition-all`}
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full text-left p-5 flex items-start justify-between gap-4 hover:bg-slate-50/50 transition-colors"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <SeverityBadge
              severity={alert.severity}
              label={alert.severity_label}
              color={alert.color}
            />
            <span className="font-mono text-xs text-slate-500">
              {alert.alert_id}
            </span>
            <span className="text-xs font-medium text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
              {alert.type === "allergy_precaution"
                ? "Allergy Precaution"
                : "Drug Interaction"}
            </span>
          </div>

          <h3 className="text-base font-bold text-slate-900">{alert.title}</h3>

          <div className="flex flex-wrap items-center gap-1.5">
            {alert.medications_involved.map((med) => (
              <span
                key={med}
                className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-xs font-semibold text-slate-800"
              >
                {med}
              </span>
            ))}
            <span className="text-xs text-slate-500 pl-1">· {alert.action}</span>
          </div>
        </div>

        <span className="text-slate-400 p-1 shrink-0">
          {expanded ? (
            <ChevronUp className="h-5 w-5" />
          ) : (
            <ChevronDown className="h-5 w-5" />
          )}
        </span>
      </button>

      {expanded && (
        <div className="px-5 pb-5 pt-2 border-t border-slate-200/70 bg-white space-y-3 text-sm">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Plain-Language Explanation
            </p>
            <p className="text-slate-800 leading-relaxed">{alert.plain_explanation}</p>
          </div>

          {alert.localized_explanation && (
            <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-800">
                <Languages className="h-3.5 w-3.5" />
                Explanation in Your Selected Language
              </div>
              <p className="text-xs sm:text-sm text-teal-950 leading-relaxed">
                {alert.localized_explanation}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Stethoscope className="h-3.5 w-3.5 text-teal-700" />
                Recommended Next Step
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {alert.recommendation}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <BookOpen className="h-3.5 w-3.5 text-sky-700" />
                Reference Source
              </div>
              <p className="text-xs text-slate-700">
                {alert.source.database} ·{" "}
                <span className="font-mono font-semibold">
                  {alert.source.reference_id}
                </span>
              </p>
              <p className="text-[11px] text-slate-500">{alert.description}</p>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
