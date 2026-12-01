/** Demo mode is ON unless NEXT_PUBLIC_USE_MOCK is explicitly "false". */
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, "");
export const DEMO_LABEL = "DEMO DATA — NOT REAL MEDICAL ANALYSIS";
