/**
 * Authoritative TypeScript types mapped 1:1 to hc04-backend Pydantic schemas.
 * Do not invent extra response properties or clinical fields.
 */

export type SeverityLevel = "high" | "moderate" | "caution" | "unknown";
export type SeverityColor = "red" | "orange" | "yellow" | "gray";
export type MatchStatus = "matched" | "unmatched";
export type PreferredLanguage =
  | "en"
  | "hi"
  | "te"
  | "ml"
  | "ta"
  | "kn"
  | "mr"
  | "bn";

export interface ErrorDetail {
  code: string;
  message: string;
  details: string;
}

export interface ErrorResponse {
  error: ErrorDetail;
}

export interface HealthReferenceCoverage {
  medicines: number;
  ingredients: number;
  interactions: number;
}

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  environment: string;
  reference_coverage: HealthReferenceCoverage;
}

export interface MedicineSearchItem {
  medicine_id: string;
  generic_name: string;
  brand_names: string[];
  strengths: string[];
  dosage_forms: string[];
  active_ingredients: string[];
}

export interface MedicineSearchResponse {
  results: MedicineSearchItem[];
  total: number;
}

export interface ExtractedMedicationCandidate {
  raw_text: string;
  suggested_name: string;
  strength: string | null;
  frequency: string | null;
  confidence: number;
  requires_user_confirmation: boolean;
}

export interface PrescriptionExtractResponse {
  status: string;
  extracted_medications: ExtractedMedicationCandidate[];
  message: string;
  requires_verification: boolean;
}

export interface PatientContext {
  age: number | null;
  sex: string | null;
  conditions: string[];
  allergies: string[];
  kidney_status: string | null;
  liver_status: string | null;
  pregnancy_status: string | null;
  preferred_language: PreferredLanguage;
}

export interface MedicationInput {
  name: string;
  brand?: string | null;
  strength?: string | null;
  dose?: string | null;
  frequency?: string | null;
  route?: string | null;
  duration?: string | null;
}

export interface AnalysisCheckRequest {
  patient: PatientContext;
  medications: MedicationInput[];
}

export interface AnalysisSummary {
  medications_submitted: number;
  medications_matched: number;
  interaction_alerts: number;
  duplicate_alerts: number;
  unmatched_medications: number;
}

export interface AnalyzedMedication {
  input_name: string;
  medicine_id: string | null;
  normalized_name: string | null;
  generic_name: string | null;
  match_status: MatchStatus;
  confidence: number;
  active_ingredients: string[];
  strength: string | null;
  dose: string | null;
  frequency: string | null;
  route: string | null;
  localized_instruction?: string | null;
}

export interface AlertSource {
  database: string;
  reference_id: string;
}

export interface SafetyAlertOut {
  alert_id: string;
  type: string;
  severity: SeverityLevel;
  severity_label: string;
  color: SeverityColor;
  action: string;
  medications_involved: string[];
  title: string;
  description: string;
  plain_explanation: string;
  localized_explanation: string | null;
  recommendation: string;
  source: AlertSource;
}

export interface DuplicateAlertOut {
  alert_id: string;
  type: "duplicate_ingredient";
  severity: SeverityLevel;
  severity_label: string;
  color: SeverityColor;
  action: string;
  medications_involved: string[];
  shared_ingredients: string[];
  message: string;
  plain_explanation: string;
  localized_explanation: string | null;
  recommendation: string;
}

export interface UnmatchedMedicationOut {
  input_name: string;
  match_status: "unmatched";
  confidence: number;
  severity: "unknown";
  color: "gray";
  message: string;
  action: string;
}

export interface AnalysisCheckResponse {
  analysis_id: string;
  created_at: string;
  status: string;
  summary: AnalysisSummary;
  medications: AnalyzedMedication[];
  alerts: SafetyAlertOut[];
  duplicates: DuplicateAlertOut[];
  unmatched: UnmatchedMedicationOut[];
  context_notes: string[];
  no_interaction_notice: string | null;
  coverage_notice: string;
  disclaimer: string;
}

export interface SafetyReportResponse {
  report_id: string;
  analysis_id: string;
  generated_at: string;
  status: string;
  patient: PatientContext;
  summary: AnalysisSummary;
  medications: AnalyzedMedication[];
  alerts: SafetyAlertOut[];
  duplicates: DuplicateAlertOut[];
  unmatched: UnmatchedMedicationOut[];
  context_notes: string[];
  next_steps: string[];
  localized_next_steps?: string[];
  localized_disclaimer?: string | null;
  no_interaction_notice: string | null;
  coverage_notice: string;
  disclaimer: string;
}
