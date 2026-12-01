"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Database,
  FileText,
  Layers,
  Pill,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";

import { ErrorBanner } from "@/components/ErrorBanner";
import { getHealth, isDemoModeEnabled, listAnalyses } from "@/lib/api";
import type { AnalysisCheckResponse, HealthResponse } from "@/types/api";

export default function DashboardPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [analyses, setAnalyses] = useState<AnalysisCheckResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [healthRes, historyRes] = await Promise.all([
        getHealth(),
        listAnalyses(10),
      ]);
      setHealth(healthRes);
      setAnalyses(historyRes);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const totalMedicinesChecked = analyses.reduce(
    (sum, item) => sum + item.summary.medications_submitted,
    0,
  );
  const totalAlertsFlagged = analyses.reduce(
    (sum, item) =>
      sum + item.summary.interaction_alerts + item.summary.duplicate_alerts,
    0,
  );

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 text-white p-6 sm:p-10 shadow-md relative overflow-hidden">
        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-200 text-xs font-semibold">
            <ShieldCheck className="h-4 w-4" />
            Evidence-Backed Medication Safety Assistant
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            MedGuard AI
          </h1>
          <p className="text-slate-200 text-base sm:text-lg max-w-2xl">
            Know what you take. Understand potential drug interactions, duplicate active
            ingredients, and unverified medicines with clear, pharmacist-ready safety reports.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/check"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm shadow-sm transition-colors"
            >
              <PlusCircle className="h-4 w-4" />
              Start Medication Check
            </Link>
            {analyses[0] && (
              <Link
                href={`/reports/${encodeURIComponent(analyses[0].analysis_id)}`}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-teal-200 hover:text-white text-sm font-semibold transition-colors"
              >
                <FileText className="h-4 w-4" />
                View Latest Report
              </Link>
            )}
          </div>
        </div>
      </section>

      {isDemoModeEnabled() && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-center justify-between gap-3">
          <span>
            <strong>Offline Demo Mode Enabled:</strong> Set{" "}
            <code className="font-mono">NEXT_PUBLIC_ENABLE_DEMO_MODE=false</code> to require the
            live FastAPI backend.
          </span>
        </div>
      )}

      {error !== null && <ErrorBanner error={error} onRetry={loadDashboard} />}

      {/* Summary KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wide">
            <span>Previous Analyses</span>
            <Clock className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {loading ? "—" : analyses.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Saved safety reviews</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wide">
            <span>Medicines Checked</span>
            <Pill className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {loading ? "—" : totalMedicinesChecked}
          </p>
          <p className="text-xs text-slate-500 mt-1">Across recent checks</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wide">
            <span>Active Alerts</span>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {loading ? "—" : totalAlertsFlagged}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Interactions & duplicate flags
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wide">
            <span>Reference Catalog</span>
            <Database className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {loading || !health
              ? "—"
              : `${health.reference_coverage.medicines} meds`}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {health
              ? `${health.reference_coverage.ingredients} ingredients · ${health.reference_coverage.interactions} rules`
              : "Connecting to backend..."}
          </p>
        </div>
      </section>

      {/* Previous Analyses List */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">
              Previous Safety Analyses
            </h2>
          </div>
          <Link
            href="/check"
            className="text-xs font-semibold text-teal-700 hover:text-teal-800"
          >
            + Start New Check
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading analysis history...</div>
        ) : analyses.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-700">
              No medication safety checks recorded yet.
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Start a new safety check to normalize medicines, inspect potential interactions, detect
              overlapping ingredients, and generate a downloadable report.
            </p>
            <Link
              href="/check"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700"
            >
              Start Medication Check
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {analyses.map((item) => (
              <div
                key={item.analysis_id}
                className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-slate-900">
                      {item.analysis_id}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(item.created_at).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                      {item.summary.medications_submitted} submitted (
                      {item.summary.medications_matched} matched)
                    </span>
                    {item.summary.interaction_alerts > 0 && (
                      <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 font-semibold">
                        {item.summary.interaction_alerts} interaction alert(s)
                      </span>
                    )}
                    {item.summary.duplicate_alerts > 0 && (
                      <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-800 font-semibold">
                        {item.summary.duplicate_alerts} duplicate(s)
                      </span>
                    )}
                    {item.summary.unmatched_medications > 0 && (
                      <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-medium">
                        {item.summary.unmatched_medications} unmatched
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/results/${encodeURIComponent(item.analysis_id)}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors"
                  >
                    Safety Results
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/reports/${encodeURIComponent(item.analysis_id)}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-xs font-semibold text-white transition-colors"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Report
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
