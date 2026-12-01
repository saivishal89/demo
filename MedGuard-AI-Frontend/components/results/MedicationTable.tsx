import { CircleCheck, CircleHelp } from "lucide-react";
import type { MedicationResult } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";

export function MedicationTable({ medications }: { medications: MedicationResult[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-sm">
        <caption className="sr-only">Medications submitted for analysis</caption>
        <thead>
          <tr className="border-b border-ink-200 text-ink-500">
            <th scope="col" className="py-2.5 pr-4 font-medium">Entered as</th>
            <th scope="col" className="py-2.5 pr-4 font-medium">Matched name</th>
            <th scope="col" className="py-2.5 pr-4 font-medium">Dose and frequency</th>
            <th scope="col" className="py-2.5 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {medications.map((m) => (
            <tr key={m.id} className="border-b border-ink-100 last:border-0">
              <th scope="row" className="py-3 pr-4 font-medium text-ink-900">{m.inputName}</th>
              <td className="py-3 pr-4 text-ink-700">{m.normalizedName ?? "Not available"}</td>
              <td className="py-3 pr-4 text-ink-700">{m.dosage}, {m.frequency}</td>
              <td className="py-3">
                {m.status === "matched" ? (
                  <Badge tone="success"><CircleCheck className="h-3.5 w-3.5" aria-hidden /> Matched</Badge>
                ) : (
                  <Badge tone="neutral"><CircleHelp className="h-3.5 w-3.5" aria-hidden /> Unmatched</Badge>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
