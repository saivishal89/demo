"use client";

import { useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { CircleAlert, UploadCloud } from "lucide-react";
import { cn, formatBytes } from "@/lib/utils";

export const ACCEPTED_TYPES = ["application/pdf", "image/png", "image/jpeg"];
export const MAX_BYTES = 10 * 1024 * 1024;

export function validateFile(file: File): string | null {
  if (file.size === 0) return "This file is empty. Choose a different file.";
  if (!ACCEPTED_TYPES.includes(file.type)) return "Unsupported file type. Upload a PDF, PNG or JPG.";
  if (file.size > MAX_BYTES) return `This file is ${formatBytes(file.size)}. The maximum size is 10 MB.`;
  return null;
}

export function Dropzone({ onFile, hasFile }: { onFile: (file: File) => void; hasFile: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  function handle(list: FileList | null) {
    if (!list || list.length === 0) return;
    if (list.length > 1) {
      setError("Upload one file at a time.");
      return;
    }
    const file = list[0];
    if (!file) return;
    const problem = validateFile(file);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    onFile(file);
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    handle(e.dataTransfer.files);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-describedby="dropzone-help"
        onClick={() => inputRef.current?.click()}
        onKeyDown={onKeyDown}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition",
          dragging ? "border-brand-500 bg-brand-50" : error ? "border-rose-300 bg-rose-50/50" : "border-ink-300 bg-white hover:border-brand-400 hover:bg-brand-50/40",
        )}
      >
        <span className={cn("flex h-14 w-14 items-center justify-center rounded-full transition", dragging ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700")}>
          <UploadCloud className="h-7 w-7" aria-hidden />
        </span>
        <p className="mt-4 text-base font-semibold text-ink-900">{hasFile ? "Drop a different file to replace it" : "Drag and drop a prescription here"}</p>
        <p className="mt-1 text-sm text-ink-600">or <span className="font-medium text-brand-700 underline">browse your files</span></p>
        <p id="dropzone-help" className="mt-3 text-xs text-ink-500">PDF, PNG or JPG, up to 10 MB</p>
        <input ref={inputRef} type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" className="sr-only" tabIndex={-1} aria-label="Choose prescription file" onChange={(e) => { handle(e.target.files); e.target.value = ""; }} />
      </div>
      {error && (
        <p role="alert" className="mt-3 flex items-start gap-2 text-sm font-medium text-rose-700">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}
