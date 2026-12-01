"use client";

import { useEffect, useState } from "react";
import { CircleCheck, FileText, Trash2 } from "lucide-react";
import { formatBytes } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function FilePreview({ file, onRemove }: { file: File; onRemove: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  const isImage = file.type.startsWith("image/");

  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-4 border-b border-ink-100 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <FileText className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-ink-900">{file.name}</p>
          <p className="text-sm text-ink-500">{formatBytes(file.size)} · {isImage ? "Image" : "PDF"}</p>
        </div>
        <Button variant="danger" size="sm" onClick={onRemove}><Trash2 className="h-4 w-4" aria-hidden /> Remove</Button>
      </div>
      <p role="status" className="flex items-center gap-2 bg-emerald-50 px-4 py-2 text-sm text-emerald-900">
        <CircleCheck className="h-4 w-4" aria-hidden /> File ready to attach.
      </p>
      <div className="bg-ink-50 p-4">
        {url && isImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={`Preview of ${file.name}`} className="mx-auto max-h-96 rounded-lg border border-ink-200 bg-white object-contain" />
        )}
        {url && !isImage && <iframe src={url} title={`Preview of ${file.name}`} className="h-96 w-full rounded-lg border border-ink-200 bg-white" />}
      </div>
    </Card>
  );
}
