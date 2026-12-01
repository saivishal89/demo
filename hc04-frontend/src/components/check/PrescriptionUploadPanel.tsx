"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  Loader2,
  Plus,
  UploadCloud,
} from "lucide-react";

import { ApiClientError, extractPrescription } from "@/lib/api";
import type { ExtractedMedicationCandidate, MedicationInput } from "@/types/api";

interface PrescriptionUploadPanelProps {
  onAddExtracted: (med: MedicationInput) => void;
}

export function PrescriptionUploadPanel({
  onAddExtracted,
}: PrescriptionUploadPanelProps) {
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    code: string;
    message: string;
    details: string;
  } | null>(null);
  const [candidates, setCandidates] = useState<ExtractedMedicationCandidate[]>([]);

  const processFile = async (file: File) => {
    setSelectedFileName(file.name);
    setUploading(true);
    setNotice(null);
    setSuccessMessage(null);
    setCandidates([]);

    try {
      const res = await extractPrescription(file);
      setCandidates(res.extracted_medications);
      if (res.extracted_medications.length === 0) {
        setNotice({
          code: res.status.toUpperCase(),
          message: res.message,
          details: "Please add or verify medicines manually below.",
        });
      } else {
        setSuccessMessage(res.message);
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        setNotice({
          code: err.code,
          message: err.message,
          details: err.details,
        });
      } else {
        setNotice({
          code: "UPLOAD_ERROR",
          message: "Unable to process prescription upload.",
          details: "Please enter medicines using search or manual entry.",
        });
      }
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
    e.target.value = "";
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (uploading) return;
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      await processFile(droppedFile);
    }
  };

  const handleAddAll = () => {
    candidates.forEach((cand) => {
      onAddExtracted({
        name: cand.suggested_name,
        strength: cand.strength,
        frequency: cand.frequency,
      });
    });
    setCandidates([]);
    setSuccessMessage("Added all verified prescription medicines to your list.");
  };

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-xl border-2 border-dashed p-5 space-y-3 transition-colors ${
        isDragging
          ? "border-teal-500 bg-teal-50/70"
          : "border-slate-300 bg-slate-50/60 hover:border-slate-400"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`h-10 w-10 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
              isDragging
                ? "bg-teal-100 text-teal-700 border-teal-300"
                : "bg-sky-50 text-sky-700 border-sky-200"
            }`}
          >
            <UploadCloud className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {isDragging
                ? "Drop your prescription file here"
                : "Drag & Drop or Upload Prescription (Optional)"}
            </h3>
            <p className="text-xs text-slate-600">
              Drag a file here or click Choose File. Supports PNG, JPEG, WEBP, or PDF up to 5 MB.
            </p>
            {selectedFileName && (
              <p className="text-[11px] font-mono text-slate-500 mt-1">
                Selected file: {selectedFileName}
              </p>
            )}
          </div>
        </div>

        <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer transition-colors shrink-0">
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
              Extracting...
            </>
          ) : (
            <>
              <FileUp className="h-4 w-4 text-sky-700" />
              Choose File
            </>
          )}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,application/pdf"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {successMessage && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2.5 flex items-center gap-2 text-xs text-teal-900 font-medium">
          <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {notice && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <div className="flex items-center gap-2 font-semibold">
              <span>{notice.message}</span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-100 border border-amber-200">
                {notice.code}
              </span>
            </div>
            {notice.details && <p className="mt-0.5 text-amber-800">{notice.details}</p>}
          </div>
        </div>
      )}

      {candidates.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-700">
              Verify Extracted Medicines ({candidates.length}):
            </p>
            <button
              type="button"
              onClick={handleAddAll}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Add All ({candidates.length}) to List
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {candidates.map((cand, idx) => (
              <div
                key={`${cand.raw_text}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">
                    {cand.suggested_name}
                  </p>
                  <p className="text-slate-500 truncate">
                    {[cand.strength, cand.frequency].filter(Boolean).join(" · ") ||
                      cand.raw_text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAddExtracted({
                      name: cand.suggested_name,
                      strength: cand.strength,
                      frequency: cand.frequency,
                    });
                    setCandidates((prev) => prev.filter((_, i) => i !== idx));
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-600 text-white font-semibold hover:bg-teal-700 shrink-0"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
