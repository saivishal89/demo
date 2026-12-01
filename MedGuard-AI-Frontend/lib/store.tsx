"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import type { AnalysisResult, Medication, PatientInfo } from "./types";

const STORAGE_KEY = "medguard:session:v1";

interface Persisted {
  patient: PatientInfo | null;
  medications: Medication[];
  result: AnalysisResult | null;
}
interface State extends Persisted {
  file: File | null;
  hydrated: boolean;
}

type Action =
  | { type: "hydrate"; data: Partial<Persisted> }
  | { type: "patient"; patient: PatientInfo }
  | { type: "addMed"; med: Medication }
  | { type: "addMeds"; meds: Medication[] }
  | { type: "updateMed"; med: Medication }
  | { type: "removeMed"; id: string }
  | { type: "clearMeds" }
  | { type: "file"; file: File | null }
  | { type: "result"; result: AnalysisResult | null }
  | { type: "reset" };

const initial: State = { patient: null, medications: [], result: null, file: null, hydrated: false };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate":
      return { ...state, ...action.data, hydrated: true };
    case "patient":
      return { ...state, patient: action.patient, result: null };
    case "addMed":
      return { ...state, medications: [...state.medications, action.med], result: null };
    case "addMeds":
      return { ...state, medications: [...state.medications, ...action.meds], result: null };
    case "updateMed":
      return { ...state, medications: state.medications.map((m) => (m.id === action.med.id ? action.med : m)), result: null };
    case "removeMed":
      return { ...state, medications: state.medications.filter((m) => m.id !== action.id), result: null };
    case "clearMeds":
      return { ...state, medications: [], result: null };
    case "file":
      return { ...state, file: action.file, result: null };
    case "result":
      return { ...state, result: action.result };
    case "reset":
      return { ...initial, hydrated: true };
  }
}

interface Ctx extends State {
  setPatient: (p: PatientInfo) => void;
  addMedication: (m: Medication) => void;
  addMedications: (m: Medication[]) => void;
  updateMedication: (m: Medication) => void;
  removeMedication: (id: string) => void;
  clearMedications: () => void;
  setFile: (f: File | null) => void;
  setResult: (r: AnalysisResult | null) => void;
  reset: () => void;
}

const AnalysisContext = createContext<Ctx | null>(null);

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      dispatch({ type: "hydrate", data: raw ? (JSON.parse(raw) as Partial<Persisted>) : {} });
    } catch {
      dispatch({ type: "hydrate", data: {} });
    }
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    try {
      const data: Persisted = { patient: state.patient, medications: state.medications, result: state.result };
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* storage unavailable: the app still works for this page view */
    }
  }, [state.hydrated, state.patient, state.medications, state.result]);

  const actions = useMemo(
    () => ({
      setPatient: (patient: PatientInfo) => dispatch({ type: "patient", patient }),
      addMedication: (med: Medication) => dispatch({ type: "addMed", med }),
      addMedications: (meds: Medication[]) => dispatch({ type: "addMeds", meds }),
      updateMedication: (med: Medication) => dispatch({ type: "updateMed", med }),
      removeMedication: (id: string) => dispatch({ type: "removeMed", id }),
      clearMedications: () => dispatch({ type: "clearMeds" }),
      setFile: (file: File | null) => dispatch({ type: "file", file }),
      setResult: (result: AnalysisResult | null) => dispatch({ type: "result", result }),
      reset: () => dispatch({ type: "reset" }),
    }),
    [],
  );

  const value = useMemo(() => ({ ...state, ...actions }), [state, actions]);
  return <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>;
}

export function useAnalysis(): Ctx {
  const ctx = useContext(AnalysisContext);
  if (!ctx) throw new Error("useAnalysis must be used inside <AnalysisProvider>");
  return ctx;
}
