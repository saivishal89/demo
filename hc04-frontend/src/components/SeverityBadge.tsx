import { getRiskVisualStyle } from "@/lib/severity";
import type { SeverityColor, SeverityLevel } from "@/types/api";

interface SeverityBadgeProps {
  severity: SeverityLevel;
  label: string;
  color: SeverityColor;
}

export function SeverityBadge({ severity, label, color }: SeverityBadgeProps) {
  const style = getRiskVisualStyle(color, severity);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style.badgeBg} ${style.badgeText} ${style.badgeBorder}`}
    >
      <span className={`h-2 w-2 rounded-full ${style.dotColor}`} />
      {label}
    </span>
  );
}
