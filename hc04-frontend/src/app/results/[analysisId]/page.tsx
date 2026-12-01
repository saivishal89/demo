"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Copy,
  Download,
  FileText,
  HelpCircle,
  Info,
  Loader2,
  PlusCircle,
} from "lucide-react";

import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { ErrorBanner } from "@/components/ErrorBanner";
import { AlertCard } from "@/components/results/AlertCard";
import { DuplicateCard } from "@/components/results/DuplicateCard";
import { MedicationResultCard } from "@/components/results/MedicationResultCard";
import { downloadReportPdf, getAnalysis } from "@/lib/api";
import type { AnalysisCheckResponse } from "@/types/api";

type ResultTab = "all" | "interactions" | "duplicates" | "unmatched" | "medicines";

export default function SafetyResultsPage() {
  const params = useParams<{ analysisId: string }>();
  const analysisId = params.analysisId;

  const [analysis, setAnalysis] = useState<AnalysisCheckResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<unknown>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>("all");

  const loadAnalysis = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAnalysis(analysisId);
      setAnalysis(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [analysisId]);

  useEffect(() => {
    loadAnalysis();
  }, [loadAnalysis]);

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
          Loading safety results for <span className="font-mono">{analysisId}</span>...
        </p>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="space-y-4">
        <ErrorBanner error={error} onRetry={loadAnalysis} />
        <Link
          href="/check"
          className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:underline"
        >
          ← Start a New Medication Check
        </Link>
      </div>
    );
  }

  const tabs: { id: ResultTab; label: string; count: number }[] = [
    {
      id: "all",
      label: "All Findings",
      count:
        analysis.alerts.length +
        analysis.duplicates.length +
        analysis.unmatched.length,
    },
    {
      id: "interactions",
      label: "Interaction Alerts",
      count: analysis.alerts.length,
    },
    {
      id: "duplicates",
      label: "Duplicate Medicines",
      count: analysis.duplicates.length,
    },
    {
      id: "unmatched",
      label: "Unmatched Medicines",
      count: analysis.unmatched.length,
    },
    {
      id: "medicines",
      label: "All Medicines",
      count: analysis.medications.length,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Medication Safety Results
            </h1>
            <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
              {analysis.analysis_id}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Completed {new Date(analysis.created_at).toLocaleString()}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/check"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs sm:text-sm font-semibold text-slate-800 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            New Check
          </Link>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs sm:text-sm font-semibold text-slate-800 transition-colors disabled:opacity-60"
          >
            {downloadingPdf ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download PDF
          </button>
          <Link
            href={`/reports/${encodeURIComponent(analysis.analysis_id)}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-xs sm:text-sm font-semibold text-white shadow-sm transition-colors"
          >
            <FileText className="h-4 w-4" />
            Full Report
          </Link>
        </div>
      </div>

      {pdfError !== null && <ErrorBanner error={pdfError} />}

      {/* Summary Metric Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Submitted
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {analysis.summary.medications_submitted}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Matched
          </p>
          <p className="text-2xl font-bold text-teal-700 mt-1">
            {analysis.summary.medications_matched}
          </p>
        </div>
        <div className="rounded-xl border border-red-200 bg-red-50/40 p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-red-700">
            Interaction Alerts
          </p>
          <p className="text-2xl font-bold text-red-800 mt-1">
            {analysis.summary.interaction_alerts}
          </p>
        </div>
        <div className="rounded-xl border border-orange-200 bg-orange-50/40 p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-orange-700">
            Duplicates
          </p>
          <p className="text-2xl font-bold text-orange-800 mt-1">
            {analysis.summary.duplicate_alerts}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-100/70 p-4 shadow-sm col-span-2 lg:col-span-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
            Unmatched
          </p>
          <p className="text-2xl font-bold text-slate-800 mt-1">
            {analysis.summary.unmatched_medications}
          </p>
        </div>
      </section>

      {/* Notices */}
      {analysis.no_interaction_notice && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 flex items-start gap-2.5 text-sm text-sky-900">
          <Info className="h-5 w-5 text-sky-700 shrink-0 mt-0.5" />
          <span>{analysis.no_interaction_notice}</span>
        </div>
      )}

      {analysis.context_notes.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 space-y-1 text-xs text-slate-700">
          <p className="font-semibold text-slate-900">Clinical Context Notes</p>
          {analysis.context_notes.map((note, idx) => (
            <p key={idx}>• {note}</p>
          ))}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[11px] font-mono ${
                activeTab === tab.id
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Section Content */}
      <div className="space-y-6">
        {(activeTab === "all" || activeTab === "interactions") && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Interaction & Precaution Alerts ({analysis.alerts.length})
              </h2>
            </div>
            {analysis.alerts.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                {analysis.no_interaction_notice ||
                  "No drug interaction alerts triggered for matched medicines in the reference database."}
              </p>
            ) : (
              <div className="space-y-3">
                {analysis.alerts.map((alert) => (
                  <AlertCard key={alert.alert_id} alert={alert} />
                ))}
              </div>
            )}
          </section>
        )}

        {(activeTab === "all" || activeTab === "duplicates") && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Copy className="h-5 w-5 text-orange-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Possible Duplicate Active Ingredients ({analysis.duplicates.length})
              </h2>
            </div>
            {analysis.duplicates.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                No overlapping active ingredients detected among matched medicines.
              </p>
            ) : (
              <div className="space-y-3">
                {analysis.duplicates.map((dup) => (
                  <DuplicateCard key={dup.alert_id} duplicate={dup} />
                ))}
              </div>
            )}
          </section>
        )}

        {(activeTab === "all" || activeTab === "unmatched") && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-slate-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Unmatched / Unverified Medicines ({analysis.unmatched.length})
              </h2>
            </div>
            {analysis.unmatched.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                All submitted medicines were matched against the reference catalog.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {analysis.unmatched.map((item, idx) => (
                  <div
                    key={`${item.input_name}-${idx}`}
                    className="rounded-2xl border border-l-4 border-l-slate-400 border-slate-200 bg-white p-4 shadow-sm space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {item.input_name}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-300">
                        Unable to verify
                      </span>
                    </div>
                    <p className="text-xs text-slate-700">{item.message}</p>
                    <p className="text-xs font-medium text-slate-600">
                      Next step: {item.action}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {(activeTab === "all" || activeTab === "medicines") && (
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">
              Submitted Medications ({analysis.medications.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {analysis.medications.map((med, idx) => (
                <MedicationResultCard
                  key={`${med.input_name}-${idx}`}
                  medication={med}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <DisclaimerBanner
        disclaimer={analysis.disclaimer}
        coverageNotice={analysis.coverage_notice}
      />
    </div>
  );
}
