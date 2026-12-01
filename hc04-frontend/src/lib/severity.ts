import type { SeverityColor, SeverityLevel } from "@/types/api";

export interface RiskVisualStyle {
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  cardBorder: string;
  cardBg: string;
  dotColor: string;
}

/**
 * Pure presentation mapping for backend-provided severity/color metadata.
 * Never infers or alters severity; never uses green to imply guaranteed safety.
 */
export function getRiskVisualStyle(
  color: SeverityColor | undefined,
  severity?: SeverityLevel,
): RiskVisualStyle {
  const resolved = color ?? (severity === "high" ? "red" : severity === "moderate" ? "orange" : severity === "caution" ? "yellow" : "gray");

  switch (resolved) {
    case "red":
      return {
        badgeBg: "bg-red-100",
        badgeText: "text-red-800",
        badgeBorder: "border-red-300",
        cardBorder: "border-l-4 border-l-red-600 border-red-200",
        cardBg: "bg-red-50/40",
        dotColor: "bg-red-600",
      };
    case "orange":
      return {
        badgeBg: "bg-orange-100",
        badgeText: "text-orange-800",
        badgeBorder: "border-orange-300",
        cardBorder: "border-l-4 border-l-orange-500 border-orange-200",
        cardBg: "bg-orange-50/40",
        dotColor: "bg-orange-500",
      };
    case "yellow":
      return {
        badgeBg: "bg-amber-100",
        badgeText: "text-amber-900",
        badgeBorder: "border-amber-300",
        cardBorder: "border-l-4 border-l-amber-500 border-amber-200",
        cardBg: "bg-amber-50/40",
        dotColor: "bg-amber-500",
      };
    case "gray":
    default:
      return {
        badgeBg: "bg-slate-100",
        badgeText: "text-slate-700",
        badgeBorder: "border-slate-300",
        cardBorder: "border-l-4 border-l-slate-400 border-slate-200",
        cardBg: "bg-slate-50/60",
        dotColor: "bg-slate-500",
      };
  }
}
