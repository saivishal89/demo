"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Info } from "lucide-react";
import { useAnalysis } from "@/lib/store";
import { USE_MOCK } from "@/lib/config";
import { PageHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Dropzone } from "@/components/upload/Dropzone";
import { FilePreview } from "@/components/upload/FilePreview";

export default function UploadPage() {
  const router = useRouter();
  const { file, setFile } = useAnalysis();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Prescription upload" description="Optional. Attach a prescription so it travels with the analysis request. You can also skip this step." />

      <div className="space-y-6">
        <Dropzone hasFile={!!file} onFile={setFile} />
        {file && <FilePreview file={file} onRemove={() => setFile(null)} />}

        {USE_MOCK && (
          <p className="flex items-start gap-2 rounded-lg bg-ink-50 p-3 text-xs leading-relaxed text-ink-600">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            Demo mode: the file stays in your browser and is not read, scanned or uploaded. Reading prescriptions is the job of the backend.
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-ink-200 pt-6 sm:flex-row sm:justify-between">
          <Button variant="ghost" onClick={() => router.push("/medications")}><ArrowLeft className="h-4 w-4" aria-hidden /> Back</Button>
          <Button size="lg" onClick={() => router.push("/analysis")}>
            {file ? "Run analysis" : "Skip and run analysis"} <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  );
}
