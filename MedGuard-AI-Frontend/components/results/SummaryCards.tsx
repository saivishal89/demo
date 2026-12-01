import { Layers, type LucideIcon, Pill, ScanSearch, ShieldAlert } from "lucide-react";
import type { AnalysisSummary } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { SeverityBadge } from "./SeverityBadge";

function Stat({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: number; tone: string }) {
  return (
    <Card className="p-5">
      <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl", tone)}>
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <p className="font-display mt-4 text-3xl font-semibold text-ink-950">{value}</p>
      <p className="text-sm text-ink-600">{label}</p>
    </Card>
  );
}

export function SummaryCards({ summary }: { summary: AnalysisSummary }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <Card className="bg-gradient-to-br from-brand-50 to-white p-5 sm:col-span-2 lg:col-span-1">
        <p className="text-sm font-medium text-ink-600">Highest severity flagged</p>
        <div className="mt-4"><SeverityBadge severity={summary.overallRisk} /></div>
        <p className="mt-3 text-xs leading-relaxed text-ink-500">Taken from the alerts below. Demo values are placeholders.</p>
      </Card>
      <Stat icon={Pill} label="Medications" value={summary.totalMedications} tone="bg-brand-50 text-brand-700" />
      <Stat icon={ShieldAlert} label="Interaction alerts" value={summary.interactionCount} tone="bg-rose-50 text-rose-700" />
      <Stat icon={Layers} label="Duplicate alerts" value={summary.duplicateCount} tone="bg-amber-50 text-amber-800" />
      <Stat icon={ScanSearch} label="Unmatched" value={summary.unmatchedCount} tone="bg-ink-100 text-ink-700" />
    </div>
  );
}
