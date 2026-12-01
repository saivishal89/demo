"use client";

import { useState } from "react";
import { ArrowRight, Info, Plus, UserCheck, X } from "lucide-react";

import { SUPPORTED_LANGUAGES } from "@/lib/languages";
import type { PatientContext, PreferredLanguage } from "@/types/api";

interface PatientContextStepProps {
  patient: PatientContext;
  onChange: (updated: PatientContext) => void;
  onNext: () => void;
}

const COMMON_CONDITIONS = ["diabetes", "hypertension", "heart disease", "asthma"];
const COMMON_ALLERGIES = ["penicillin", "sulfa", "aspirin"];

export function PatientContextStep({
  patient,
  onChange,
  onNext,
}: PatientContextStepProps) {
  const [conditionInput, setConditionInput] = useState("");
  const [allergyInput, setAllergyInput] = useState("");

  const toggleItem = (field: "conditions" | "allergies", value: string) => {
    const normalized = value.trim().toLowerCase();
    if (!normalized) return;
    const current = patient[field];
    const exists = current.some((item) => item.toLowerCase() === normalized);
    onChange({
      ...patient,
      [field]: exists
        ? current.filter((item) => item.toLowerCase() !== normalized)
        : [...current, normalized],
    });
  };

  const addCustomTag = (
    field: "conditions" | "allergies",
    raw: string,
    clear: () => void,
  ) => {
    const cleaned = raw.trim().toLowerCase();
    if (!cleaned) return;
    if (!patient[field].some((item) => item.toLowerCase() === cleaned)) {
      onChange({ ...patient, [field]: [...patient[field], cleaned] });
    }
    clear();
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Patient Context (Optional)
            </h2>
            <p className="text-sm text-slate-600">
              Provide optional clinical context for allergy cross-checks and tailored precautions.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onNext}
          className="text-sm font-medium text-teal-700 hover:text-teal-800 underline underline-offset-4 self-start sm:self-center"
        >
          Skip to Medicines →
        </button>
      </div>

      <div className="rounded-xl bg-sky-50/70 border border-sky-200 px-4 py-3 flex items-start gap-2.5 text-xs text-sky-900">
        <Info className="h-4 w-4 text-sky-700 shrink-0 mt-0.5" />
        <span>
          Every field on this step is optional. If omitted, the backend still performs full drug
          matching, interaction, and duplicate ingredient checks, and notes that patient context was
          limited.
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Age (Years)
          </label>
          <input
            type="number"
            min={0}
            max={120}
            value={patient.age ?? ""}
            onChange={(e) => {
              const raw = e.target.value;
              onChange({
                ...patient,
                age: raw === "" ? null : Math.min(120, Math.max(0, Number(raw))),
              });
            }}
            placeholder="e.g. 60"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Sex
          </label>
          <select
            value={patient.sex ?? ""}
            onChange={(e) =>
              onChange({ ...patient, sex: e.target.value || null })
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          >
            <option value="">Prefer not to specify</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Explanation Language
          </label>
          <select
            value={patient.preferred_language}
            onChange={(e) =>
              onChange({
                ...patient,
                preferred_language: e.target.value as PreferredLanguage,
              })
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.optionLabel}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Kidney Status
          </label>
          <select
            value={patient.kidney_status ?? "unknown"}
            onChange={(e) =>
              onChange({ ...patient, kidney_status: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          >
            <option value="unknown">Unknown</option>
            <option value="normal">Normal</option>
            <option value="impaired">Impaired / CKD</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Liver Status
          </label>
          <select
            value={patient.liver_status ?? "unknown"}
            onChange={(e) =>
              onChange({ ...patient, liver_status: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          >
            <option value="unknown">Unknown</option>
            <option value="normal">Normal</option>
            <option value="impaired">Impaired</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Pregnancy / Lactation
          </label>
          <select
            value={patient.pregnancy_status ?? ""}
            onChange={(e) =>
              onChange({
                ...patient,
                pregnancy_status: e.target.value || null,
              })
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          >
            <option value="">Not applicable / Unknown</option>
            <option value="pregnant">Pregnant</option>
            <option value="breastfeeding">Breastfeeding</option>
          </select>
        </div>
      </div>

      {/* Conditions & Allergies */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Medical Conditions
          </label>
          <div className="flex flex-wrap gap-2">
            {COMMON_CONDITIONS.map((cond) => {
              const active = patient.conditions.includes(cond);
              return (
                <button
                  key={cond}
                  type="button"
                  onClick={() => toggleItem("conditions", cond)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? "bg-teal-600 text-white border-teal-600"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {cond}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={conditionInput}
              onChange={(e) => setConditionInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomTag("conditions", conditionInput, () =>
                    setConditionInput(""),
                  );
                }
              }}
              placeholder="Add other condition..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() =>
                addCustomTag("conditions", conditionInput, () =>
                  setConditionInput(""),
                )
              }
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
          {patient.conditions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {patient.conditions.map((c) => (
                <span
                  key={c}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-50 text-teal-800 border border-teal-200 text-xs font-medium"
                >
                  {c}
                  <button
                    type="button"
                    aria-label={`Remove ${c}`}
                    onClick={() => toggleItem("conditions", c)}
                    className="hover:text-teal-950"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Known Drug Allergies
          </label>
          <div className="flex flex-wrap gap-2">
            {COMMON_ALLERGIES.map((allergy) => {
              const active = patient.allergies.includes(allergy);
              return (
                <button
                  key={allergy}
                  type="button"
                  onClick={() => toggleItem("allergies", allergy)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? "bg-red-600 text-white border-red-600"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {allergy}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={allergyInput}
              onChange={(e) => setAllergyInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomTag("allergies", allergyInput, () =>
                    setAllergyInput(""),
                  );
                }
              }}
              placeholder="Add allergy (e.g. penicillin)..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() =>
                addCustomTag("allergies", allergyInput, () =>
                  setAllergyInput(""),
                )
              }
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
          {patient.allergies.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {patient.allergies.map((a) => (
                <span
                  key={a}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-red-50 text-red-800 border border-red-200 text-xs font-medium"
                >
                  {a}
                  <button
                    type="button"
                    aria-label={`Remove ${a}`}
                    onClick={() => toggleItem("allergies", a)}
                    className="hover:text-red-950"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm transition-colors"
        >
          Continue to Add Medicines
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
