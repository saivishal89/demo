import { CircleCheck, ShieldAlert, TriangleAlert } from "lucide-react";
import type { RiskLevel } from "@/lib/types";
import { Badge, type BadgeTone } from "@/components/ui/Badge";

const MAP: Record<RiskLevel, { label: string; tone: BadgeTone; Icon: typeof CircleCheck }> = {
  none: { label: "None flagged", tone: "success", Icon: CircleCheck },
  low: { label: "Low", tone: "brand", Icon: CircleCheck },
  moderate: { label: "Moderate", tone: "warning", Icon: TriangleAlert },
  high: { label: "High", tone: "danger", Icon: ShieldAlert },
};

export const SEVERITY_ACCENT: Record<RiskLevel, string> = {
  none: "border-l-emerald-500",
  low: "border-l-brand-500",
  moderate: "border-l-amber-500",
  high: "border-l-rose-500",
};

export function SeverityBadge({ severity, prefix }: { severity: RiskLevel; prefix?: string }) {
  const { label, tone, Icon } = MAP[severity];
  return (
    <Badge tone={tone}>
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {prefix ? `${prefix}: ` : ""}{label}
    </Badge>
  );
}
