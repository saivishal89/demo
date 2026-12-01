"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, ClipboardList, Layers, Pencil, RotateCcw, ShieldAlert } from "lucide-react";
import { useAnalysis } from "@/lib/store";
import { formatDateTime } from "@/lib/utils";
import { Card, Skeleton } from "@/components/ui/Card";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tabs, type TabItem } from "@/components/ui/Tabs";
import { DemoNotice } from "@/components/results/DemoNotice";
import { SummaryCards } from "@/components/results/SummaryCards";
import { MedicationTable } from "@/components/results/MedicationTable";
import { AlertCard } from "@/components/results/AlertCard";

function NoneFound({ icon: Icon, text }: { icon: typeof CircleCheck; text: string }) {
  return <EmptyState icon={Icon} title="Nothing flagged" description={text} />;
}

export default function ResultsPage() {
  const router = useRouter();
  const { result, hydrated, reset } = useAnalysis();
  const [tab, setTab] = useState("overview");

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  if (!result) {
    return (
      <div className="mx-auto max-w-2xl">
        <EmptyState icon={ClipboardList} title="No results yet" description="Run an analysis to see your results dashboard. Results are cleared when the inputs change.">
          <ButtonLink href="/patient">Start a safety check</ButtonLink>
          <ButtonLink href="/medications" variant="secondary">Review medications</ButtonLink>
        </EmptyState>
      </div>
    );
  }

  const { summary } = result;
  const tabs: TabItem[] = [
    { id: "overview", label: "Overview" },
    { id: "interactions", label: "Interactions", count: summary.interactionCount },
    { id: "duplicates", label: "Duplicates", count: summary.duplicateCount },
    { id: "unmatched", label: "Unmatched", count: summary.unmatchedCount },
  ];
  const bySeverity = (["high", "moderate", "low"] as const).map((s) => ({
    s,
    n: [...result.interactions, ...result.duplicates].filter((a) => a.severity === s).length,
  }));
  const totalAlerts = bySeverity.reduce((a, b) => a + b.n, 0);
  const barColor = { high: "bg-rose-500", moderate: "bg-amber-400", low: "bg-brand-500" } as const;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">Results dashboard</h1>
          <p className="mt-2 text-sm text-ink-600">
            {result.patient.fullName} · Report {result.reportId} · {formatDateTime(result.generatedAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => router.push("/medications")}><Pencil className="h-4 w-4" aria-hidden /> Edit medications</Button>
          <ButtonLink href="/report"><ClipboardList className="h-4 w-4" aria-hidden /> View detailed report</ButtonLink>
        </div>
      </div>

      {result.isDemo && <DemoNotice />}
      <SummaryCards summary={summary} />

      <div>
        <Tabs tabs={tabs} active={tab} onChange={setTab} idPrefix="results" />
        <div role="tabpanel" id={`results-panel-${tab}`} aria-labelledby={`results-tab-${tab}`} tabIndex={0} className="pt-6 focus:outline-none">
          {tab === "overview" && (
            <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
              <Card className="p-6">
                <h2 className="text-lg font-semibold text-ink-900">Medications</h2>
                <div className="mt-4"><MedicationTable medications={result.medications} /></div>
              </Card>
              <Card className="p-6">
                <h2 className="text-lg font-semibold text-ink-900">Alerts by severity</h2>
                {totalAlerts === 0 ? (
                  <p className="mt-4 text-sm text-ink-600">No alerts in this report.</p>
                ) : (
                  <ul className="mt-5 space-y-4">
                    {bySeverity.map(({ s, n }) => (
                      <li key={s}>
                        <div className="flex justify-between text-sm">
                          <span className="font-medium capitalize text-ink-800">{s}</span>
                          <span className="text-ink-600">{n}</span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink-100">
                          <div className={`h-full rounded-full transition-all duration-700 ${barColor[s]}`} style={{ width: `${(n / totalAlerts) * 100}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          )}
          {tab === "interactions" &&
            (result.interactions.length === 0 ? (
              <NoneFound icon={ShieldAlert} text="No interaction alerts are included in this report." />
            ) : (
              <div className="space-y-4">{result.interactions.map((a) => <AlertCard key={a.id} alert={a} medications={result.medications} />)}</div>
            ))}
          {tab === "duplicates" &&
            (result.duplicates.length === 0 ? (
              <NoneFound icon={Layers} text="No duplicate alerts are included in this report." />
            ) : (
              <div className="space-y-4">{result.duplicates.map((a) => <AlertCard key={a.id} alert={a} medications={result.medications} />)}</div>
            ))}
          {tab === "unmatched" &&
            (result.unmatched.length === 0 ? (
              <NoneFound icon={CircleCheck} text="Every medication was matched." />
            ) : (
              <ul className="space-y-3">
                {result.unmatched.map((u) => (
                  <li key={u.medicationId}>
                    <Card className="p-5">
                      <p className="font-medium text-ink-900">{u.inputName}</p>
                      <p className="mt-1 text-sm text-ink-600">{u.reason}</p>
                    </Card>
                  </li>
                ))}
              </ul>
            ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-ink-200 pt-6 sm:flex-row sm:justify-between">
        <Button variant="ghost" onClick={() => { reset(); router.push("/patient"); }}><RotateCcw className="h-4 w-4" aria-hidden /> Start a new check</Button>
        <ButtonLink href="/report" size="lg">Open detailed report</ButtonLink>
      </div>
    </div>
  );
}
