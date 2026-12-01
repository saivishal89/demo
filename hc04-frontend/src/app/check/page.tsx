"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Pill,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import { ErrorBanner } from "@/components/ErrorBanner";
import { AnalysisProgressView } from "@/components/check/AnalysisProgressView";
import { MedicineSearchInput } from "@/components/check/MedicineSearchInput";
import { PatientContextStep } from "@/components/check/PatientContextStep";
import { PrescriptionUploadPanel } from "@/components/check/PrescriptionUploadPanel";
import { checkAnalysis } from "@/lib/api";
import type { MedicationInput, PatientContext } from "@/types/api";

const INITIAL_PATIENT: PatientContext = {
  age: null,
  sex: null,
  conditions: [],
  allergies: [],
  kidney_status: "unknown",
  liver_status: "unknown",
  pregnancy_status: null,
  preferred_language: "en",
};

const SAMPLE_MEDICATIONS: MedicationInput[] = [
  { name: "Warf", strength: "5 mg", dose: "1 tablet", frequency: "once daily", route: "oral" },
  { name: "Ecosprin", strength: "75 mg", dose: "1 tablet", frequency: "once daily", route: "oral" },
  { name: "Dolo 650", strength: "650 mg", dose: "1 tablet", frequency: "as needed", route: "oral" },
  { name: "Combiflam", dose: "1 tablet", frequency: "twice daily", route: "oral" },
  { name: "UnknownMysteryDrug" },
];

function CheckWizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const startInUploadMode = searchParams.get("mode") === "upload";

  const [step, setStep] = useState<1 | 2 | 3>(startInUploadMode ? 2 : 1);
  const [patient, setPatient] = useState<PatientContext>(INITIAL_PATIENT);
  const [medications, setMedications] = useState<MedicationInput[]>([]);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    if (startInUploadMode) {
      setStep(2);
    }
  }, [startInUploadMode]);

  const handleAddMedication = (med: MedicationInput) => {
    setMedications((prev) => [...prev, med]);
    setError(null);
  };

  const handleRemoveMedication = (index: number) => {
    setMedications((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleLoadSampleList = () => {
    setMedications(SAMPLE_MEDICATIONS);
    setError(null);
  };

  const handleRunAnalysis = async () => {
    if (medications.length === 0) {
      setError(new Error("Add at least one medicine before running the safety check."));
      return;
    }

    setError(null);
    setStep(3);

    try {
      const result = await checkAnalysis({
        patient,
        medications,
      });
      router.push(`/results/${encodeURIComponent(result.analysis_id)}`);
    } catch (err) {
      setStep(2);
      setError(err);
    }
  };

  if (step === 3) {
    return <AnalysisProgressView />;
  }

  return (
    <div className="space-y-6">
      {/* Header & Stepper */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            New Medication Safety Check
          </h1>
          <p className="text-sm text-slate-600">
            Enter your medicines from all prescriptions to check interactions, duplicates, and
            identification status.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`px-3 py-1.5 rounded-full border transition-colors ${
              step === 1
                ? "bg-teal-600 text-white border-teal-600"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            1. Patient Context
          </button>
          <span className="text-slate-300">→</span>
          <button
            type="button"
            onClick={() => setStep(2)}
            className={`px-3 py-1.5 rounded-full border transition-colors ${
              step === 2
                ? "bg-teal-600 text-white border-teal-600"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            2. Add Medicines ({medications.length})
          </button>
        </div>
      </div>

      {error !== null && <ErrorBanner error={error} />}

      {step === 1 ? (
        <PatientContextStep
          patient={patient}
          onChange={setPatient}
          onNext={() => setStep(2)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left column: Search, Manual Entry & Upload */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Add Your Medicines
                </h2>
                <p className="text-xs text-slate-600">
                  Search our reference catalog or type any medicine name manually.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Patient Details
              </button>
            </div>

            <PrescriptionUploadPanel onAddExtracted={handleAddMedication} />

            <MedicineSearchInput
              onAddMedication={handleAddMedication}
              onLoadSampleList={handleLoadSampleList}
            />
          </div>

          {/* Right column: Active Medication List & Submit */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Pill className="h-5 w-5 text-teal-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Medication List ({medications.length})
                </h2>
              </div>
              {medications.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMedications([])}
                  className="text-xs text-slate-500 hover:text-red-600"
                >
                  Clear all
                </button>
              )}
            </div>

            {medications.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center space-y-2">
                <p className="text-sm font-medium text-slate-700">
                  No medicines added yet
                </p>
                <p className="text-xs text-slate-500">
                  Search on the left, enter manually, or click &ldquo;Load Sample Demo List&rdquo; to
                  test interactions, duplicates, and unmatched handling.
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {medications.map((med, idx) => (
                  <li
                    key={`${med.name}-${idx}`}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-semibold text-sm text-slate-900 truncate">
                        {med.name}
                      </p>
                      <p className="text-xs text-slate-600">
                        {[med.strength, med.dose, med.frequency, med.route]
                          .filter(Boolean)
                          .join(" · ") || "No dosage details specified"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveMedication(idx)}
                      aria-label={`Remove ${med.name}`}
                      className="text-slate-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition-colors shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              onClick={handleRunAnalysis}
              disabled={medications.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-bold shadow-sm transition-colors"
            >
              <ShieldCheck className="h-5 w-5" />
              CHECK MEDICATION SAFETY
            </button>

            <p className="text-[11px] text-slate-500 text-center">
              All safety checks are executed deterministically by the MedGuard AI backend against
              the reference dataset.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CheckPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading safety check wizard...
        </div>
      }
    >
      <CheckWizardContent />
    </Suspense>
  );
}
