import { Info, ShieldAlert } from "lucide-react";

interface DisclaimerBannerProps {
  disclaimer: string;
  coverageNotice?: string;
}

export function DisclaimerBanner({ disclaimer, coverageNotice }: DisclaimerBannerProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-2 print-clean">
      <div className="flex items-start gap-2.5">
        <ShieldAlert className="h-5 w-5 text-sky-700 mt-0.5 shrink-0" />
        <div className="text-sm text-slate-700">
          <span className="font-semibold text-slate-900">Medical Safety Disclaimer: </span>
          {disclaimer}
        </div>
      </div>
      {coverageNotice && (
        <div className="flex items-start gap-2.5 pt-2 border-t border-slate-100">
          <Info className="h-4 w-4 text-slate-500 mt-0.5 shrink-0" />
          <p className="text-xs text-slate-600">{coverageNotice}</p>
        </div>
      )}
    </div>
  );
}
