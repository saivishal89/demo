import { API_BASE_URL, USE_MOCK } from "./config";
import { mockAnalyze } from "./mock";
import { MEDICINE_NAMES } from "./medicine-names";
import type { AnalysisRequest, AnalysisResult } from "./types";

/**
 * API layer. Everything the UI needs from the backend goes through this file.
 *
 * Proposed REST contract for the FastAPI teammate (adjust freely, then update here):
 *   POST {BASE}/api/v1/analyze          multipart/form-data
 *        field "payload"      JSON string: { patient: PatientInfo, medications: Medication[] }
 *        field "prescription" optional file (PDF/PNG/JPG, max 10 MB)
 *        -> 200 AnalysisResult (see lib/types.ts)
 *   GET  {BASE}/api/v1/medicines/search?q=<text>
 *        -> 200 { "results": string[] }
 */

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === "AbortError";
}

export async function analyze(req: AnalysisRequest, signal?: AbortSignal): Promise<AnalysisResult> {
  if (USE_MOCK) return mockAnalyze(req, signal);
  if (!API_BASE_URL) {
    throw new ApiError("The backend URL is not set. Add NEXT_PUBLIC_API_BASE_URL to .env.local and restart the dev server.");
  }

  const form = new FormData();
  form.append("payload", JSON.stringify({ patient: req.patient, medications: req.medications }));
  if (req.prescription) form.append("prescription", req.prescription);

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/api/v1/analyze`, { method: "POST", body: form, signal });
  } catch (err) {
    if (isAbortError(err)) throw err;
    throw new ApiError("Could not reach the analysis service. Check that the backend is running and try again.");
  }
  if (!res.ok) {
    throw new ApiError(`The analysis service returned an error (HTTP ${res.status}). Please try again.`, res.status);
  }
  try {
    return (await res.json()) as AnalysisResult;
  } catch {
    throw new ApiError("The analysis service sent a response the app could not read.");
  }
}

export async function searchMedicines(query: string, signal?: AbortSignal): Promise<string[]> {
  const q = query.trim().toLowerCase();
  if (USE_MOCK || !API_BASE_URL) {
    return MEDICINE_NAMES.filter((n) => n.toLowerCase().includes(q)).slice(0, 6);
  }
  const res = await fetch(`${API_BASE_URL}/api/v1/medicines/search?q=${encodeURIComponent(query.trim())}`, { signal });
  if (!res.ok) return [];
  const data = (await res.json()) as { results?: string[] };
  return data.results ?? [];
}
