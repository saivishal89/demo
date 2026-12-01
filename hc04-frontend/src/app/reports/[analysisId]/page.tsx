"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Languages,
  Loader2,
  Printer,
  ShieldCheck,
} from "lucide-react";

import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { ErrorBanner } from "@/components/ErrorBanner";
import { SeverityBadge } from "@/components/SeverityBadge";
import { downloadReportPdf, getReport } from "@/lib/api";
import { getLanguageMeta } from "@/lib/languages";
import type { SafetyReportResponse } from "@/types/api";

export default function FullReportPage() {
  const params = useParams<{ analysisId: string }>();
  const analysisId = params.analysisId;

  const [report, setReport] = useState<SafetyReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<unknown>(null);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getReport(analysisId);
      setReport(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [analysisId]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    setPdfError(null);
    try {
      await downloadReportPdf(analysisId);
    } catch (err) {
      setPdfError(err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600 mx-auto" />
        <p className="text-sm font-medium text-slate-700">
          Preparing medication safety report...
        </p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="space-y-4">
        <ErrorBanner error={error} onRetry={loadReport} />
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const langMeta = getLanguageMeta(report.patient.preferred_language);
  const isNonEnglish = langMeta.code !== "en";

  return (
    <div className="space-y-6">
      {/* Action Toolbar */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          href={`/results/${encodeURIComponent(report.analysis_id)}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Safety Results
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold">
            <Languages className="h-3.5 w-3.5" />
            Print Language: {langMeta.nativeName}
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors"
          >
            <Printer className="h-4 w-4" />
            Print Report
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-sm font-semibold text-white shadow-sm transition-colors disabled:opacity-60"
          >
            {downloadingPdf ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download PDF
          </button>
        </div>
      </div>

      {pdfError !== null && <ErrorBanner error={pdfError} />}

      {/* Printable Report Sheet */}
      <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm space-y-8 print-clean">
        {/* Report Header */}
        <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="flex items-start gap-3">
            <div className="h-11 w-11 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Medication Safety Report
              </h1>
              {isNonEnglish && (
                <p className="text-base font-bold text-teal-800 mt-0.5">
                  {langMeta.reportTitle} ({langMeta.nativeName})
                </p>
              )}
              <p className="text-sm text-slate-600">
                MedGuard AI · Prepared for patient, doctor, or pharmacist review
              </p>
            </div>
          </div>

          <div className="text-xs text-slate-600 sm:text-right space-y-0.5 font-mono">
            <p>Report ID: {report.report_id}</p>
            <p>Analysis ID: {report.analysis_id}</p>
            <p>Generated: {new Date(report.generated_at).toLocaleString()}</p>
          </div>
        </header>

        {/* Patient Medication Schedule ("When to Take") in Selected Language */}
        <section className="rounded-2xl border border-teal-200 bg-teal-50/40 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-teal-700" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {langMeta.whenToTakeTitle}
              </h2>
              {isNonEnglish && (
                <p className="text-xs text-teal-900">
                  When to take each medicine ({langMeta.nativeName}) — follow your doctor&apos;s
                  exact prescription.
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {report.medications.map((med, idx) => (
              <div
                key={`schedule-${med.input_name}-${idx}`}
                className="rounded-xl border border-teal-200/80 bg-white p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-slate-900">
                    {med.input_name}
                    {med.strength ? ` (${med.strength})` : ""}
                  </span>
                  {med.generic_name && (
                    <span className="text-xs text-slate-500">{med.generic_name}</span>
                  )}
                </div>
                <p className="text-sm font-medium text-teal-950 leading-relaxed">
                  {med.localized_instruction ||
                    [med.dose, med.frequency, med.route].filter(Boolean).join(" · ") ||
                    "Follow your doctor's prescribed schedule."}
                </p>
                <p className="text-[11px] text-slate-500">
                  {[med.dose, med.frequency, med.route].filter(Boolean).join(" · ") ||
                    "Dosage timing not specified"}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Patient & Summary Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2 text-xs">
            <h2 className="text-sm font-bold text-slate-900">Patient Context</h2>
            <p>
              <span className="font-semibold text-slate-700">Age / Sex:</span>{" "}
              {report.patient.age ?? "Not provided"} /{" "}
              {report.patient.sex ?? "Not specified"}
            </p>
            <p>
              <span className="font-semibold text-slate-700">Language:</span>{" "}
              {langMeta.optionLabel}
            </p>
            <p>
              <span className="font-semibold text-slate-700">Conditions:</span>{" "}
              {report.patient.conditions.length > 0
                ? report.patient.conditions.join(", ")
                : "None provided"}
            </p>
            <p>
              <span className="font-semibold text-slate-700">Allergies:</span>{" "}
              {report.patient.allergies.length > 0
                ? report.patient.allergies.join(", ")
                : "None provided"}
            </p>
            <p>
              <span className="font-semibold text-slate-700">
                Kidney / Liver:
              </span>{" "}
              {report.patient.kidney_status ?? "unknown"} /{" "}
              {report.patient.liver_status ?? "unknown"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2 text-xs">
            <h2 className="text-sm font-bold text-slate-900">
              Analysis Summary
            </h2>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <span className="text-slate-500">Submitted:</span>{" "}
                <strong className="text-slate-900">
                  {report.summary.medications_submitted}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Matched:</span>{" "}
                <strong className="text-teal-700">
                  {report.summary.medications_matched}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Interaction Alerts:</span>{" "}
                <strong className="text-red-700">
                  {report.summary.interaction_alerts}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Duplicates:</span>{" "}
                <strong className="text-orange-700">
                  {report.summary.duplicate_alerts}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Unmatched:</span>{" "}
                <strong className="text-slate-800">
                  {report.summary.unmatched_medications}
                </strong>
              </div>
            </div>
          </div>
        </section>

        {/* Medications Table */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">
            Submitted Medications
          </h2>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Entered Name</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Generic Name</th>
                  <th className="px-4 py-3">Active Ingredients</th>
                  <th className="px-4 py-3">Regimen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.medications.map((med, idx) => (
                  <tr key={`${med.input_name}-${idx}`}>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {med.input_name}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          med.match_status === "matched"
                            ? "bg-teal-50 text-teal-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {med.match_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {med.generic_name ?? "—"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">
                      {med.active_ingredients.length > 0
                        ? med.active_ingredients.join(", ")
                        : "Unverified"}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {[med.strength, med.dose, med.frequency, med.route]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Alerts */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">
            {isNonEnglish
              ? `${langMeta.alertsTitle} / Safety Alerts`
              : "Safety Alerts & Precautions"}
          </h2>
          {report.alerts.length === 0 ? (
            <p className="text-sm text-slate-600 rounded-xl border border-slate-200 p-4">
              {report.no_interaction_notice ||
                "No known interaction alerts identified in the reference database."}
            </p>
          ) : (
            <div className="space-y-3">
              {report.alerts.map((alert) => (
                <div
                  key={alert.alert_id}
                  className="rounded-xl border border-slate-200 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <SeverityBadge
                        severity={alert.severity}
                        label={alert.severity_label}
                        color={alert.color}
                      />
                      <span className="font-bold text-sm text-slate-900">
                        {alert.title}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-slate-500">
                      {alert.source.database} ({alert.source.reference_id})
                    </span>
                  </div>
                  {alert.localized_explanation && (
                    <p className="text-sm font-medium text-teal-950 bg-teal-50 border border-teal-200 rounded-lg p-3">
                      <span className="block text-[11px] font-bold text-teal-800 mb-0.5">
                        {langMeta.nativeName}
                      </span>
                      {alert.localized_explanation}
                    </p>
                  )}
                  <p className="text-sm text-slate-800">{alert.plain_explanation}</p>
                  <p className="text-xs font-medium text-slate-700">
                    Recommendation: {alert.recommendation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Duplicates */}
        {report.duplicates.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">
              {isNonEnglish
                ? `${langMeta.duplicatesTitle} / Possible Duplicate Active Ingredients`
                : "Possible Duplicate Active Ingredients"}
            </h2>
            <div className="space-y-2.5">
              {report.duplicates.map((dup) => (
                <div
                  key={dup.alert_id}
                  className="rounded-xl border border-orange-200 bg-orange-50/40 p-4 space-y-2 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <SeverityBadge
                      severity={dup.severity}
                      label={dup.severity_label}
                      color={dup.color}
                    />
                    <span className="font-semibold text-slate-900">
                      {dup.medications_involved.join(" + ")} (shared:{" "}
                      {dup.shared_ingredients.join(", ")})
                    </span>
                  </div>
                  {dup.localized_explanation && (
                    <p className="text-sm font-medium text-teal-950 bg-teal-50 border border-teal-200 rounded-lg p-3">
                      <span className="block text-[11px] font-bold text-teal-800 mb-0.5">
                        {langMeta.nativeName}
                      </span>
                      {dup.localized_explanation}
                    </p>
                  )}
                  <p className="text-slate-800">{dup.plain_explanation}</p>
                  <p className="text-xs text-slate-700 font-medium">
                    {dup.recommendation}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Unmatched */}
        {report.unmatched.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              Unverified Medicines
            </h2>
            <ul className="space-y-2 text-sm text-slate-700">
              {report.unmatched.map((item, idx) => (
                <li
                  key={`${item.input_name}-${idx}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5"
                >
                  <strong>{item.input_name}:</strong> {item.message} {item.action}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Recommended Next Steps */}
        <section className="rounded-xl border border-teal-200 bg-teal-50/50 p-5 space-y-2.5">
          <h2 className="text-base font-bold text-slate-900">
            {isNonEnglish
              ? `${langMeta.nextStepsTitle} / Recommended Next Steps`
              : "Recommended Next Steps"}
          </h2>
          {report.localized_next_steps && report.localized_next_steps.length > 0 && (
            <ul className="space-y-1.5 text-sm font-medium text-teal-950 pb-2 border-b border-teal-200/70">
              {report.localized_next_steps.map((step, idx) => (
                <li key={`loc-${idx}`} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          )}
          <ul className="space-y-1.5 text-sm text-slate-800">
            {report.next_steps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </section>

        {report.localized_disclaimer && (
          <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-sm font-medium text-sky-950">
            <span className="block text-xs font-bold text-sky-800 mb-1">
              {langMeta.nativeName}
            </span>
            {report.localized_disclaimer}
          </div>
        )}

        <DisclaimerBanner
          disclaimer={report.disclaimer}
          coverageNotice={report.coverage_notice}
        />
      </article>
    </div>
  );
}
