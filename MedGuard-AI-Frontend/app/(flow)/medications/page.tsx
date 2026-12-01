"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { ArrowLeft, ArrowRight, Check, Pencil, Pill, Plus, Trash2, TriangleAlert, X } from "lucide-react";
import { useAnalysis } from "@/lib/store";
import { uid } from "@/lib/utils";
import type { Medication } from "@/lib/types";
import { Card, PageHeader, Skeleton } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, ariaFor, inputClass } from "@/components/ui/Field";
import { MedicineSearchInput } from "@/components/medications/MedicineSearchInput";

interface MedForm {
  name: string;
  dosage: string;
  frequency: string;
  notes: string;
}

const EMPTY: MedForm = { name: "", dosage: "", frequency: "", notes: "" };
const FREQUENCIES = ["Once daily", "Twice daily", "Three times daily", "Four times daily", "Every 8 hours", "Weekly", "As needed", "Other"];

export default function MedicationsPage() {
  const router = useRouter();
  const { medications, patient, hydrated, addMedication, addMedications, updateMedication, removeMedication, clearMedications } = useAnalysis();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [notice, setNotice] = useState("");
  const formRef = useRef<HTMLDivElement>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MedForm>({ defaultValues: EMPTY, mode: "onTouched" });

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(t);
  }, [notice]);

  const onSubmit = (v: MedForm) => {
    const med: Medication = {
      id: editingId ?? uid(),
      name: v.name.trim(),
      dosage: v.dosage.trim(),
      frequency: v.frequency,
      notes: v.notes.trim() || undefined,
    };
    if (editingId) {
      updateMedication(med);
      setNotice(`Saved changes to ${med.name}.`);
    } else {
      addMedication(med);
      setNotice(`Added ${med.name}.`);
    }
    setEditingId(null);
    reset(EMPTY);
  };

  const startEdit = (m: Medication) => {
    setEditingId(m.id);
    setConfirmId(null);
    reset({ name: m.name, dosage: m.dosage, frequency: m.frequency, notes: m.notes ?? "" });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    reset(EMPTY);
  };

  const loadDemo = () => {
    addMedications(
      [1, 2, 3, 4].map((n) => ({ id: uid(), name: `Demo Medication ${n}`, dosage: "100 mg", frequency: "Once daily" })),
    );
    setNotice("Added 4 demo medications.");
  };

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  return (
    <div>
      <PageHeader title="Medications" description="Add every medicine the patient takes, including over-the-counter products. You can edit or remove entries before continuing." />

      {!patient && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>
            Patient information is missing. <Link href="/patient" className="font-semibold underline">Add patient information</Link> before running the analysis.
          </p>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div ref={formRef} className="lg:sticky lg:top-24 lg:self-start">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-ink-900">{editingId ? "Edit medication" : "Add a medication"}</h2>
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-5">
              <Field id="med-name" label="Medicine name" required error={errors.name?.message} hint="Pick a suggestion or type the name as written.">
                <Controller
                  name="name"
                  control={control}
                  rules={{
                    required: "Enter a medicine name.",
                    minLength: { value: 2, message: "Name must be at least 2 characters." },
                    maxLength: { value: 80, message: "Name must be 80 characters or fewer." },
                  }}
                  render={({ field }) => (
                    <MedicineSearchInput
                      id="med-name"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      error={errors.name?.message}
                      describedBy={errors.name ? "med-name-error" : "med-name-hint"}
                    />
                  )}
                />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <Field id="med-dosage" label="Dose" required error={errors.dosage?.message}>
                  <input
                    id="med-dosage"
                    type="text"
                    placeholder="e.g. 500 mg"
                    className={inputClass(!!errors.dosage)}
                    {...ariaFor("med-dosage", false, errors.dosage?.message)}
                    {...register("dosage", { required: "Enter the dose.", maxLength: { value: 40, message: "Keep the dose under 40 characters." } })}
                  />
                </Field>
                <Field id="med-frequency" label="How often" required error={errors.frequency?.message}>
                  <select
                    id="med-frequency"
                    className={inputClass(!!errors.frequency)}
                    {...ariaFor("med-frequency", false, errors.frequency?.message)}
                    {...register("frequency", { required: "Select how often it is taken." })}
                  >
                    <option value="">Select…</option>
                    {FREQUENCIES.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field id="med-notes" label="Notes" error={errors.notes?.message}>
                <input
                  id="med-notes"
                  type="text"
                  placeholder="e.g. taken with food"
                  className={inputClass(!!errors.notes)}
                  {...ariaFor("med-notes", false, errors.notes?.message)}
                  {...register("notes", { maxLength: { value: 120, message: "Keep notes under 120 characters." } })}
                />
              </Field>
              <div className="flex flex-wrap gap-3">
                <Button type="submit">
                  {editingId ? <Check className="h-4 w-4" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
                  {editingId ? "Save changes" : "Add medication"}
                </Button>
                {editingId && <Button variant="ghost" onClick={cancelEdit}>Cancel edit</Button>}
              </div>
            </form>
          </Card>
        </div>

        <section aria-labelledby="med-list-title">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="med-list-title" className="text-lg font-semibold text-ink-900">
              Medication list <span className="ml-1 rounded-full bg-ink-100 px-2 py-0.5 text-sm font-medium text-ink-600">{medications.length}</span>
            </h2>
            {medications.length > 0 &&
              (confirmClear ? (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-ink-600">Remove all?</span>
                  <Button size="sm" variant="danger" onClick={() => { clearMedications(); setConfirmClear(false); setEditingId(null); reset(EMPTY); }}>Yes, remove all</Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmClear(false)}>Keep</Button>
                </div>
              ) : (
                <Button size="sm" variant="ghost" onClick={() => setConfirmClear(true)}>Clear all</Button>
              ))}
          </div>

          <p role="status" aria-live="polite" className={notice ? "mb-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900" : "sr-only"}>
            {notice && <Check className="h-4 w-4" aria-hidden />}
            {notice}
          </p>

          {medications.length === 0 ? (
            <EmptyState icon={Pill} title="No medications yet" description="Use the form to add the first medicine, or load four placeholder entries to explore the demo.">
              <Button variant="secondary" onClick={loadDemo}>Load demo medications</Button>
            </EmptyState>
          ) : (
            <ul className="space-y-3">
              {medications.map((m) => (
                <li key={m.id}>
                  <Card className={`flex flex-wrap items-center gap-4 p-4 ${editingId === m.id ? "ring-2 ring-brand-500" : ""}`}>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <Pill className="h-5 w-5" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-ink-900">{m.name}</p>
                      <p className="text-sm text-ink-500">{m.dosage} · {m.frequency}</p>
                      {m.notes && <p className="mt-0.5 truncate text-xs text-ink-400">{m.notes}</p>}
                    </div>
                    {confirmId === m.id ? (
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="danger" onClick={() => { removeMedication(m.id); setConfirmId(null); if (editingId === m.id) cancelEdit(); setNotice(`Removed ${m.name}.`); }}>Remove</Button>
                        <Button size="sm" variant="ghost" onClick={() => setConfirmId(null)} aria-label="Cancel removal"><X className="h-4 w-4" /></Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <Button size="sm" variant="ghost" onClick={() => startEdit(m)} aria-label={`Edit ${m.name}`}><Pencil className="h-4 w-4" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => setConfirmId(m.id)} aria-label={`Remove ${m.name}`}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    )}
                  </Card>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-ink-200 pt-6 sm:flex-row sm:justify-between">
            <Button variant="ghost" onClick={() => router.push("/patient")}><ArrowLeft className="h-4 w-4" aria-hidden /> Back</Button>
            <Button size="lg" disabled={medications.length === 0} onClick={() => router.push("/upload")}>
              Continue to prescription <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </div>
          {medications.length === 0 && <p className="mt-2 text-right text-xs text-ink-500">Add at least one medication to continue.</p>}
        </section>
      </div>
    </div>
  );
}
