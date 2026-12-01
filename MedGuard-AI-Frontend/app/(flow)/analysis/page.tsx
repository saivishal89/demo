"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Pill, RotateCw, TriangleAlert } from "lucide-react";
import { analyze, isAbortError } from "@/lib/api";
import { USE_MOCK } from "@/lib/config";
import { useAnalysis } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Card, Skeleton } from "@/components/ui/Card";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

const STAGES = [
  { at: 0, label: "Preparing your request" },
  { at: 20, label: "Reading the medication list" },
  { at: 45, label: "Matching medicine names" },
  { at: 70, label: "Checking for alerts" },
  { at: 90, label: "Building the report" },
];

export default function AnalysisPage() {
  const router = useRouter();
  const { patient, medications, file, hydrated, setResult } = useAnalysis();
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const ready = hydrated && !!patient && medications.length > 0;

  useEffect(() => {
    if (!ready || !patient) return;
    setError(null);
    setProgress(0);
    const ctrl = new AbortController();
    let navTimer: ReturnType<typeof setTimeout> | undefined;

    const tick = setInterval(() => {
      setProgress((p) => (p < 92 ? Math.min(92, p + Math.max(0.35, (92 - p) * 0.035)) : p));
    }, 120);

    analyze({ patient, medications, prescription: file }, ctrl.signal)
      .then((result) => {
        clearInterval(tick);
        setProgress(100);
        setResult(result);
        navTimer = setTimeout(() => router.push("/results"), 700);
      })
      .catch((err: unknown) => {
        clearInterval(tick);
        if (isAbortError(err)) return;
        setError(err instanceof Error ? err.message : "Something went wrong while analysing. Please try again.");
      });

    return () => {
      ctrl.abort();
      clearInterval(tick);
      if (navTimer) clearTimeout(navTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, attempt]);

  if (!hydrated) return <Skeleton className="mx-auto h-80 max-w-2xl" />;

  if (!ready) {
    return (
      <div className="mx-auto max-w-2xl">
        <EmptyState icon={Pill} title="Nothing to analyse yet" description="Add patient information and at least one medication before running the analysis.">
          <ButtonLink href="/patient">Go to patient information</ButtonLink>
          <ButtonLink href="/medications" variant="secondary">Go to medications</ButtonLink>
        </EmptyState>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="border-rose-200 p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <TriangleAlert className="h-6 w-6" aria-hidden />
          </span>
          <h1 className="mt-4 text-xl font-semibold text-ink-900">The analysis did not finish</h1>
          <p role="alert" className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-600">{error}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button onClick={() => setAttempt((a) => a + 1)}><RotateCw className="h-4 w-4" aria-hidden /> Try again</Button>
            <ButtonLink href="/upload" variant="secondary">Go back</ButtonLink>
          </div>
        </Card>
      </div>
    );
  }

  const pct = Math.round(progress);
  const stageIndex = STAGES.reduce((acc, s, i) => (progress >= s.at ? i : acc), 0);
  const done = pct >= 100;

  return (
    <div className="mx-auto max-w-2xl">
      <Card className="relative overflow-hidden p-8 sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-100/60 blur-3xl" aria-hidden />
        <div className="relative flex flex-col items-center text-center">
          <div className="relative flex h-24 w-24 items-center justify-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx="50" cy="50" r="44" fill="none" strokeWidth="6" className="stroke-ink-100" />
              <circle cx="50" cy="50" r="44" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-brand-600 transition-[stroke-dashoffset] duration-300" strokeDasharray={2 * Math.PI * 44} strokeDashoffset={2 * Math.PI * 44 * (1 - progress / 100)} />
            </svg>
            <span className="font-display text-2xl font-semibold text-ink-900">{pct}%</span>
          </div>
          <h1 className="font-display mt-6 text-2xl font-semibold sm:text-3xl">{done ? "Report ready" : "Analysing medications"}</h1>
          <p className="mt-2 text-sm text-ink-600">
            {medications.length} {medications.length === 1 ? "medication" : "medications"} for {patient?.fullName}
          </p>
          {USE_MOCK && <p className="mt-3 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-950">Simulated progress. No real analysis is running.</p>}
        </div>

        <div className="relative mt-8 h-2 overflow-hidden rounded-full bg-ink-100" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Analysis progress">
          <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700 transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>

        <ul className="relative mt-8 space-y-3" aria-live="polite">
          {STAGES.map((s, i) => {
            const complete = done || i < stageIndex;
            const current = !done && i === stageIndex;
            return (
              <li key={s.label} className={cn("flex items-center gap-3 text-sm transition-colors", complete ? "text-ink-800" : current ? "font-medium text-ink-900" : "text-ink-400")}>
                <span className={cn("flex h-6 w-6 items-center justify-center rounded-full", complete ? "bg-brand-700 text-white" : current ? "bg-brand-50 text-brand-700 ring-1 ring-brand-300" : "bg-ink-100")}>
                  {complete ? <Check className="h-3.5 w-3.5" aria-hidden /> : current ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
                </span>
                {s.label}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
