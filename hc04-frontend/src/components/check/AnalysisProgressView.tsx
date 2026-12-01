"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";

const PROGRESS_STEPS = [
  "Identifying medicine names & brand aliases",
  "Resolving canonical active ingredients",
  "Checking pairwise drug-drug interactions",
  "Checking possible duplicate ingredients",
  "Preparing your patient safety report",
];

export function AnalysisProgressView() {
  const [completedIdx, setCompletedIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCompletedIdx((prev) =>
        prev < PROGRESS_STEPS.length - 1 ? prev + 1 : prev,
      );
    }, 450);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 shadow-sm max-w-xl mx-auto text-center space-y-6">
      <div className="h-14 w-14 rounded-2xl bg-teal-50 text-teal-700 border border-teal-200 flex items-center justify-center mx-auto">
        <ShieldCheck className="h-7 w-7 animate-pulse" />
      </div>
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-slate-900">
          Analyzing Your Medication List
        </h2>
        <p className="text-sm text-slate-600">
          Evaluating against the HC-04 curated drug reference database...
        </p>
      </div>

      <ul className="text-left space-y-3 bg-slate-50 rounded-xl border border-slate-200 p-4">
        {PROGRESS_STEPS.map((label, idx) => {
          const isDone = idx < completedIdx;
          const isCurrent = idx === completedIdx;
          return (
            <li key={label} className="flex items-center gap-3 text-sm">
              {isDone ? (
                <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0" />
              ) : isCurrent ? (
                <Loader2 className="h-4 w-4 text-sky-600 animate-spin shrink-0" />
              ) : (
                <span className="h-4 w-4 rounded-full border border-slate-300 shrink-0" />
              )}
              <span
                className={
                  isDone || isCurrent
                    ? "font-medium text-slate-900"
                    : "text-slate-400"
                }
              >
                {label}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
