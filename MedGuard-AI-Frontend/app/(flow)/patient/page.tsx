"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { ArrowRight, Lock } from "lucide-react";
import { useAnalysis } from "@/lib/store";
import { USE_MOCK } from "@/lib/config";
import type { Sex } from "@/lib/types";
import { Card, PageHeader } from "@/components/ui/Card";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field, ariaFor, inputClass } from "@/components/ui/Field";

interface FormValues {
  fullName: string;
  age: string;
  sex: Sex | "";
  weightKg: string;
  allergies: string;
  notes: string;
}

const EMPTY: FormValues = { fullName: "", age: "", sex: "", weightKg: "", allergies: "", notes: "" };

export default function PatientPage() {
  const router = useRouter();
  const { patient, hydrated, setPatient } = useAnalysis();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: EMPTY, mode: "onTouched" });

  useEffect(() => {
    if (hydrated && patient) {
      reset({
        fullName: patient.fullName,
        age: String(patient.age),
        sex: patient.sex,
        weightKg: patient.weightKg !== undefined ? String(patient.weightKg) : "",
        allergies: patient.allergies ?? "",
        notes: patient.notes ?? "",
      });
    }
  }, [hydrated, patient, reset]);

  const onSubmit = (v: FormValues) => {
    setPatient({
      fullName: v.fullName.trim(),
      age: Number(v.age),
      sex: v.sex as Sex,
      weightKg: v.weightKg.trim() ? Number(v.weightKg) : undefined,
      allergies: v.allergies.trim() || undefined,
      notes: v.notes.trim() || undefined,
    });
    router.push("/medications");
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Patient information" description="Tell us who the medication list is for. Fields marked with an asterisk are required." />
      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
          <Field id="fullName" label="Full name" required error={errors.fullName?.message}>
            <input
              id="fullName"
              type="text"
              autoComplete="name"
              placeholder="e.g. Asha Verma"
              className={inputClass(!!errors.fullName)}
              {...ariaFor("fullName", false, errors.fullName?.message)}
              {...register("fullName", {
                required: "Enter the patient's full name.",
                minLength: { value: 2, message: "Name must be at least 2 characters." },
                maxLength: { value: 80, message: "Name must be 80 characters or fewer." },
                pattern: { value: /^[\p{L}][\p{L}\s.'-]*$/u, message: "Use letters, spaces, apostrophes, dots or hyphens only." },
              })}
            />
          </Field>

          <div className="grid gap-6 sm:grid-cols-3">
            <Field id="age" label="Age (years)" required error={errors.age?.message}>
              <input
                id="age"
                type="number"
                inputMode="numeric"
                placeholder="e.g. 54"
                className={inputClass(!!errors.age)}
                {...ariaFor("age", false, errors.age?.message)}
                {...register("age", {
                  required: "Enter the patient's age.",
                  validate: (v) => {
                    const n = Number(v);
                    if (!Number.isInteger(n)) return "Age must be a whole number.";
                    if (n < 0 || n > 120) return "Age must be between 0 and 120.";
                    return true;
                  },
                })}
              />
            </Field>
            <Field id="sex" label="Sex" required error={errors.sex?.message}>
              <select
                id="sex"
                className={inputClass(!!errors.sex)}
                {...ariaFor("sex", false, errors.sex?.message)}
                {...register("sex", { validate: (v) => v !== "" || "Select an option." })}
              >
                <option value="">Select…</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
                <option value="unspecified">Prefer not to say</option>
              </select>
            </Field>
            <Field id="weightKg" label="Weight (kg)" error={errors.weightKg?.message}>
              <input
                id="weightKg"
                type="number"
                inputMode="decimal"
                step="0.1"
                placeholder="e.g. 68"
                className={inputClass(!!errors.weightKg)}
                {...ariaFor("weightKg", false, errors.weightKg?.message)}
                {...register("weightKg", {
                  validate: (v) => {
                    if (!v.trim()) return true;
                    const n = Number(v);
                    return (n >= 0.5 && n <= 400) || "Weight must be between 0.5 and 400 kg.";
                  },
                })}
              />
            </Field>
          </div>

          <Field id="allergies" label="Known allergies" hint="Free text, for example a list separated by commas." error={errors.allergies?.message}>
            <input
              id="allergies"
              type="text"
              className={inputClass(!!errors.allergies)}
              {...ariaFor("allergies", true, errors.allergies?.message)}
              {...register("allergies", { maxLength: { value: 300, message: "Keep this under 300 characters." } })}
            />
          </Field>

          <Field id="notes" label="Additional notes" hint="Anything else a pharmacist should know." error={errors.notes?.message}>
            <textarea
              id="notes"
              rows={3}
              className={inputClass(!!errors.notes)}
              {...ariaFor("notes", true, errors.notes?.message)}
              {...register("notes", { maxLength: { value: 500, message: "Keep this under 500 characters." } })}
            />
          </Field>

          {USE_MOCK && (
            <p className="flex items-start gap-2 rounded-lg bg-ink-50 p-3 text-xs leading-relaxed text-ink-600">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
              Demo mode: what you enter stays in this browser tab (session storage) and is cleared when the tab is closed. Nothing is sent to a server.
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-ink-100 pt-6 sm:flex-row sm:justify-between">
            <ButtonLink href="/" variant="ghost">Cancel</ButtonLink>
            <Button type="submit" size="lg">
              Continue to medications <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
