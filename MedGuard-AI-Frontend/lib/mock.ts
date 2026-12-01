import type { AnalysisRequest, AnalysisResult, DuplicateAlert, InteractionAlert, MedicationResult, UnmatchedMedication } from "./types";
import { uid } from "./utils";

const PLACEHOLDER = "Placeholder text to demonstrate the layout. No real analysis has been performed.";

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException("Aborted", "AbortError"));
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

/**
 * Builds a SYNTHETIC result so every UI state can be demonstrated.
 * It performs NO medical logic: statuses and alerts are assigned purely by
 * list position, and all texts are placeholders.
 */
export async function mockAnalyze(req: AnalysisRequest, signal?: AbortSignal): Promise<AnalysisResult> {
  await wait(4200, signal);
  const meds = req.medications;

  const medications: MedicationResult[] = meds.map((m, i) => ({
    id: m.id,
    inputName: m.name,
    normalizedName: i % 4 === 3 ? undefined : m.name,
    dosage: m.dosage,
    frequency: m.frequency,
    status: i % 4 === 3 ? "unmatched" : "matched",
  }));

  const unmatched: UnmatchedMedication[] = medications
    .filter((m) => m.status === "unmatched")
    .map((m) => ({ medicationId: m.id, inputName: m.inputName, reason: "Demo placeholder: this entry was marked unmatched by position, not by real lookup." }));

  const interactions: InteractionAlert[] = [];
  const first = meds[0], second = meds[1], third = meds[2], last = meds[meds.length - 1];
  if (first && second) {
    interactions.push({ id: uid(), medicationIds: [first.id, second.id], severity: "high", title: "Demo interaction alert (high)", description: PLACEHOLDER, recommendation: "Placeholder recommendation area. Real guidance will come from the backend." });
  }
  if (second && third) {
    interactions.push({ id: uid(), medicationIds: [second.id, third.id], severity: "moderate", title: "Demo interaction alert (moderate)", description: PLACEHOLDER });
  }
  const duplicates: DuplicateAlert[] = [];
  if (first && third && last && meds.length >= 3) {
    duplicates.push({ id: uid(), medicationIds: [first.id, last.id], severity: "low", title: "Demo duplicate alert (low)", description: PLACEHOLDER });
  }

  const overallRisk = interactions.some((a) => a.severity === "high") ? "high" : interactions.length > 0 ? "moderate" : duplicates.length > 0 ? "low" : "none";

  return {
    reportId: `DEMO-${Date.now().toString(36).toUpperCase()}`,
    generatedAt: new Date().toISOString(),
    isDemo: true,
    patient: req.patient,
    prescriptionFileName: req.prescription?.name,
    summary: {
      totalMedications: meds.length,
      matchedCount: medications.length - unmatched.length,
      unmatchedCount: unmatched.length,
      interactionCount: interactions.length,
      duplicateCount: duplicates.length,
      overallRisk,
    },
    medications,
    interactions,
    duplicates,
    unmatched,
    recommendations: ["Placeholder: the recommendations section will be populated by the backend report generator."],
    disclaimer: "This report contains synthetic placeholder content for interface demonstration only. It is not a medical analysis and must not be used for any clinical or personal decision.",
  };
}
