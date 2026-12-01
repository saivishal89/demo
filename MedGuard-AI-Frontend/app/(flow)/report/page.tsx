"use client";

import { ArrowLeft, ClipboardList, Printer, ShieldCheck } from "lucide-react";
import { useAnalysis } from "@/lib/store";
import { formatDateTime } from "@/lib/utils";
import { Skeleton } from "@/components/ui/Card";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { DemoNotice } from "@/components/results/DemoNotice";
import { MedicationTable } from "@/components/results/MedicationTable";
import { AlertCard } from "@/components/results/AlertCard";
import { SeverityBadge } from "@/components/results/SeverityBadge";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="break-inside-avoid-page border-t border-ink-200 pt-6 print:pt-4">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function ReportPage() {
  const { result, hydrated } = useAnalysis();

  if (!hydrated) return <Skeleton className="h-96 w-full" />;
  if (!result) {
    return (
      <div className="mx-auto max-w-2xl">
        <EmptyState icon={ClipboardList} title="No report available" description="Run an analysis first. The detailed report is generated from your results.">
          <ButtonLink href="/patient">Start a safety check</ButtonLink>
        </EmptyState>
      </div>
    );
  }

  const { patient, summary } = result;
  const all = result.medications;

  return (
    <div>
      <div className="mb-6 flex flex-wrap justify-between gap-3 print:hidden">
        <ButtonLink href="/results" variant="ghost"><ArrowLeft className="h-4 w-4" aria-hidden /> Back to dashboard</ButtonLink>
        <Button onClick={() => window.print()}><Printer className="h-4 w-4" aria-hidden /> Print or save as PDF</Button>
      </div>

      <article className="mx-auto max-w-4xl space-y-8 rounded-2xl border border-ink-200 bg-white p-6 shadow-sm sm:p-10 print:max-w-none print:space-y-5 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-800"><ShieldCheck className="h-5 w-5" aria-hidden /> MedGuard AI</p>
            <h1 className="font-display mt-2 text-3xl font-semibold sm:text-4xl">Medication safety report</h1>
          </div>
          <dl className="text-sm text-ink-600 sm:text-right">
            <div><dt className="inline font-medium text-ink-800">Report ID: </dt><dd className="inline">{result.reportId}</dd></div>
            <div><dt className="inline font-medium text-ink-800">Generated: </dt><dd className="inline">{formatDateTime(result.generatedAt)}</dd></div>
          </dl>
        </header>

        {result.isDemo && <DemoNotice />}

        <Section title="Patient">
          <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
            {[
              ["Name", patient.fullName],
              ["Age", `${patient.age} years`],
              ["Sex", patient.sex === "unspecified" ? "Not stated" : patient.sex.charAt(0).toUpperCase() + patient.sex.slice(1)],
              ["Weight", patient.weightKg !== undefined ? `${patient.weightKg} kg` : "Not provided"],
              ["Allergies", patient.allergies ?? "Not provided"],
              ["Notes", patient.notes ?? "None"],
              ["Prescription file", result.prescriptionFileName ?? "None attached"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="font-medium text-ink-500">{k}</dt>
                <dd className="mt-0.5 break-words text-ink-900">{v}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title="Summary">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
            <SeverityBadge severity={summary.overallRisk} prefix="Highest severity" />
            <span>{summary.totalMedications} medications</span>
            <span>{summary.matchedCount} matched</span>
            <span>{summary.unmatchedCount} unmatched</span>
            <span>{summary.interactionCount} interaction alerts</span>
            <span>{summary.duplicateCount} duplicate alerts</span>
          </div>
        </Section>

        <Section title="Medications">
          <MedicationTable medications={result.medications} />
        </Section>

        <Section title="Interaction alerts">
          {result.interactions.length === 0 ? <p className="text-sm text-ink-600">None in this report.</p> : <div className="space-y-4">{result.interactions.map((a) => <AlertCard key={a.id} alert={a} medications={all} />)}</div>}
        </Section>

        <Section title="Duplicate alerts">
          {result.duplicates.length === 0 ? <p className="text-sm text-ink-600">None in this report.</p> : <div className="space-y-4">{result.duplicates.map((a) => <AlertCard key={a.id} alert={a} medications={all} />)}</div>}
        </Section>

        <Section title="Unmatched medications">
          {result.unmatched.length === 0 ? (
            <p className="text-sm text-ink-600">Every medication was matched.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {result.unmatched.map((u) => (
                <li key={u.medicationId}><span className="font-medium text-ink-900">{u.inputName}:</span> <span className="text-ink-700">{u.reason}</span></li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Recommendations">
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-700">
            {result.recommendations.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </Section>

        <Section title="Disclaimer">
          <p className="text-sm leading-relaxed text-ink-700">{result.disclaimer}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">Always discuss medicines with a qualified doctor or pharmacist. Do not start, stop or change any medicine because of this report.</p>
        </Section>

        {result.isDemo && <DemoNotice />}
      </article>
    </div>
  );
}
