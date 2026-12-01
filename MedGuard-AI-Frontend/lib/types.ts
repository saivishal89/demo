/**
 * API contract between the Next.js frontend and the FastAPI backend.
 * The backend teammate can use these shapes as the response/request schema.
 */

export type Sex = "female" | "male" | "other" | "unspecified";
export type Severity = "low" | "moderate" | "high";
export type RiskLevel = Severity | "none";
export type MatchStatus = "matched" | "unmatched";

export interface PatientInfo {
  fullName: string;
  age: number;
  sex: Sex;
  weightKg?: number;
  allergies?: string;
  notes?: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  notes?: string;
}

export interface AnalysisRequest {
  patient: PatientInfo;
  medications: Medication[];
  prescription?: File | null;
}

export interface MedicationResult {
  id: string;
  inputName: string;
  normalizedName?: string;
  dosage: string;
  frequency: string;
  status: MatchStatus;
}

export interface InteractionAlert {
  id: string;
  medicationIds: string[];
  severity: Severity;
  title: string;
  description: string;
  recommendation?: string;
}

export interface DuplicateAlert {
  id: string;
  medicationIds: string[];
  severity: Severity;
  title: string;
  description: string;
}

export interface UnmatchedMedication {
  medicationId: string;
  inputName: string;
  reason: string;
}

export interface AnalysisSummary {
  totalMedications: number;
  matchedCount: number;
  unmatchedCount: number;
  interactionCount: number;
  duplicateCount: number;
  overallRisk: RiskLevel;
}

export interface AnalysisResult {
  reportId: string;
  generatedAt: string; // ISO 8601
  /** True when the result is synthetic demo data generated in the browser. */
  isDemo: boolean;
  patient: PatientInfo;
  prescriptionFileName?: string;
  summary: AnalysisSummary;
  medications: MedicationResult[];
  interactions: InteractionAlert[];
  duplicates: DuplicateAlert[];
  unmatched: UnmatchedMedication[];
  recommendations: string[];
  disclaimer: string;
}
