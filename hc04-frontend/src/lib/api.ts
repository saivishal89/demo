import type {
  AnalysisCheckRequest,
  AnalysisCheckResponse,
  ErrorResponse,
  HealthResponse,
  MedicineSearchResponse,
  PrescriptionExtractResponse,
  SafetyReportResponse,
} from "@/types/api";
import { DEMO_ANALYSIS, DEMO_HEALTH, DEMO_REPORT, DEMO_SEARCH_ITEMS } from "@/lib/mockData";

export const API_BASE_URL =
  (process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1").replace(/\/+$/, "");

export function isDemoModeEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_DEMO_MODE === "true";
}

export class ApiClientError extends Error {
  code: string;
  details: string;
  status: number;

  constructor(code: string, message: string, details = "", status = 500) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.details = details;
    this.status = status;
  }
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  try {
    const data = (await response.json()) as Partial<ErrorResponse>;
    if (data?.error?.code) {
      return new ApiClientError(
        data.error.code,
        data.error.message || "Request failed.",
        data.error.details || "",
        response.status,
      );
    }
  } catch {
    // Non-JSON error body
  }
  return new ApiClientError(
    "HTTP_ERROR",
    `Backend returned status ${response.status}.`,
    response.statusText,
    response.status,
  );
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError(
      "BACKEND_UNAVAILABLE",
      "Unable to connect to the MedGuard AI backend.",
      `Verify the backend service is running and reachable via ${API_BASE_URL}.`,
      0,
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return (await response.json()) as T;
}

export async function getHealth(): Promise<HealthResponse> {
  try {
    return await requestJson<HealthResponse>("/health");
  } catch (err) {
    if (err instanceof ApiClientError && err.code === "BACKEND_UNAVAILABLE" && isDemoModeEnabled()) {
      return DEMO_HEALTH;
    }
    throw err;
  }
}

export async function searchMedicines(
  query: string,
  limit = 15,
): Promise<MedicineSearchResponse> {
  const params = new URLSearchParams({ q: query, limit: String(limit) });
  try {
    return await requestJson<MedicineSearchResponse>(`/medicines/search?${params.toString()}`);
  } catch (err) {
    if (err instanceof ApiClientError && err.code === "BACKEND_UNAVAILABLE" && isDemoModeEnabled()) {
      const lowered = query.trim().toLowerCase();
      const filtered = DEMO_SEARCH_ITEMS.filter(
        (item) =>
          item.generic_name.toLowerCase().includes(lowered) ||
          item.brand_names.some((b) => b.toLowerCase().includes(lowered)) ||
          item.active_ingredients.some((i) => i.toLowerCase().includes(lowered)),
      );
      return { results: filtered, total: filtered.length };
    }
    throw err;
  }
}

export async function extractPrescription(file: File): Promise<PrescriptionExtractResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return requestJson<PrescriptionExtractResponse>("/medicines/extract", {
    method: "POST",
    body: formData,
  });
}

export async function checkAnalysis(
  payload: AnalysisCheckRequest,
): Promise<AnalysisCheckResponse> {
  try {
    return await requestJson<AnalysisCheckResponse>("/analysis/check", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    if (err instanceof ApiClientError && err.code === "BACKEND_UNAVAILABLE" && isDemoModeEnabled()) {
      return DEMO_ANALYSIS;
    }
    throw err;
  }
}

export async function listAnalyses(limit = 10): Promise<AnalysisCheckResponse[]> {
  const params = new URLSearchParams({ limit: String(limit) });
  try {
    return await requestJson<AnalysisCheckResponse[]>(`/analysis?${params.toString()}`);
  } catch (err) {
    if (err instanceof ApiClientError && err.code === "BACKEND_UNAVAILABLE" && isDemoModeEnabled()) {
      return [DEMO_ANALYSIS];
    }
    throw err;
  }
}

export async function getAnalysis(analysisId: string): Promise<AnalysisCheckResponse> {
  try {
    return await requestJson<AnalysisCheckResponse>(
      `/analysis/${encodeURIComponent(analysisId)}`,
    );
  } catch (err) {
    if (err instanceof ApiClientError && err.code === "BACKEND_UNAVAILABLE" && isDemoModeEnabled()) {
      return DEMO_ANALYSIS;
    }
    throw err;
  }
}

export async function getReport(analysisId: string): Promise<SafetyReportResponse> {
  try {
    return await requestJson<SafetyReportResponse>(
      `/reports/${encodeURIComponent(analysisId)}`,
    );
  } catch (err) {
    if (err instanceof ApiClientError && err.code === "BACKEND_UNAVAILABLE" && isDemoModeEnabled()) {
      return DEMO_REPORT;
    }
    throw err;
  }
}

export async function downloadReportPdf(analysisId: string): Promise<void> {
  const url = `${API_BASE_URL}/reports/${encodeURIComponent(analysisId)}/pdf`;
  let response: Response;
  try {
    response = await fetch(url, { cache: "no-store" });
  } catch {
    throw new ApiClientError(
      "BACKEND_UNAVAILABLE",
      "Unable to download PDF report because the backend is unreachable.",
      `Verify the backend service is running and reachable via ${API_BASE_URL}.`,
      0,
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = `medguard-report-${analysisId}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}
