import { AlertTriangle, ArrowRight, CircleHelp, Layers, Pill } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

function PreviewRow({ icon: Icon, title, meta, dot }: { icon: typeof Pill; title: string; meta: string; dot: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-ink-100 bg-white px-3.5 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-50 text-ink-600">
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink-900">{title}</p>
        <p className="truncate text-xs text-ink-500">{meta}</p>
      </div>
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dot}`} aria-hidden />
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-ink-200/70 bg-gradient-to-b from-brand-50/70 via-white to-white">
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" aria-hidden />
      <div className="container-page relative grid items-center gap-14 py-16 sm:py-24 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="animate-fade-in">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-medium text-brand-800 ring-1 ring-brand-200">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden />
            Interface prototype with synthetic demo data
          </p>
          <h1 className="font-display mt-6 text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">
            Know what is in a medication list before it becomes a problem.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-600">
            MedGuard AI turns a patient profile, a list of medicines and an optional prescription image into a structured safety report that is easy to read, print and share with a pharmacist.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/patient" size="lg">
              Start a safety check <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/#how-it-works" size="lg" variant="secondary">See how it works</ButtonLink>
          </div>
          <p className="mt-5 text-sm text-ink-500">No account needed. In demo mode nothing leaves your browser.</p>
        </div>

        <div className="relative animate-fade-in [animation-delay:150ms]" aria-hidden>
          <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-brand-200/50 via-sky-100/40 to-transparent blur-2xl" />
          <div className="relative animate-float rounded-2xl border border-ink-200 bg-white p-5 shadow-xl shadow-ink-900/5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-ink-900">Safety report</p>
                <p className="text-xs text-ink-500">Sample layout, not real data</p>
              </div>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">Demo</span>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[["4", "Medications"], ["2", "Alerts"], ["1", "Unmatched"]].map(([n, l]) => (
                <div key={l} className="rounded-xl bg-ink-50 px-3 py-3">
                  <p className="font-display text-2xl font-semibold text-ink-900">{n}</p>
                  <p className="text-xs text-ink-500">{l}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2.5">
              <PreviewRow icon={AlertTriangle} title="Interaction alert" meta="Medication A and Medication B" dot="bg-rose-500" />
              <PreviewRow icon={Layers} title="Duplicate alert" meta="Medication A and Medication D" dot="bg-amber-400" />
              <PreviewRow icon={CircleHelp} title="Unmatched entry" meta="Medication D needs review" dot="bg-ink-300" />
            </div>
            <div className="relative mt-5 h-1.5 overflow-hidden rounded-full bg-ink-100">
              <div className="absolute inset-y-0 w-1/3 animate-sweep rounded-full bg-brand-500/70" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
