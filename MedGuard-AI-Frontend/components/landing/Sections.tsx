import { ClipboardList, FileUp, Layers, Pill, Printer, ScanSearch, ShieldAlert, UserRound } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "./Reveal";

const FEATURES = [
  { icon: Pill, title: "Build a complete medication list", text: "Add every medicine with dose and frequency. Search as you type, then edit or remove entries at any time." },
  { icon: FileUp, title: "Attach a prescription", text: "Drag a PDF or photo into the uploader and preview it before you continue. Wrong file types and oversized files are caught early." },
  { icon: ShieldAlert, title: "Interaction alerts", text: "The report is designed to list interaction findings from the analysis service, each with a clear severity label." },
  { icon: Layers, title: "Duplicate alerts", text: "Findings about repeated or overlapping medicines are grouped in their own tab so they are easy to review." },
  { icon: ScanSearch, title: "Unmatched medicines", text: "Entries the service could not recognise are listed separately, so nothing is silently dropped." },
  { icon: Printer, title: "Print-ready report", text: "Open a clean, organised report and print it or save it as a PDF from your browser." },
];

const STEPS = [
  { icon: UserRound, title: "Add patient details", text: "Name, age and sex, plus optional weight and notes." },
  { icon: Pill, title: "List the medications", text: "Add each medicine with its dose and how often it is taken." },
  { icon: FileUp, title: "Attach a prescription", text: "Optional. Upload a PDF or image to include with the request." },
  { icon: ClipboardList, title: "Review the report", text: "See a dashboard first, then open the detailed, printable report." },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-20 bg-white py-20 sm:py-28">
      <div className="container-page">
        <Reveal className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Everything you need to review a medication list in one place</h2>
          <p className="mt-4 text-lg text-ink-600">Each part of the workflow has its own focused screen, from first entry to the final report.</p>
        </Reveal>
        <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title}>
              <div className="group h-full border-t border-ink-200 pt-6" style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition group-hover:bg-brand-700 group-hover:text-white">
                  <f.icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-ink-900">{f.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-600">{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-y border-ink-200/70 bg-ink-50 py-20 sm:py-28">
      <div className="container-page">
        <Reveal className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Four steps from entry to report</h2>
        </Reveal>
        <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <Reveal className="h-full">
                <div className="relative h-full rounded-2xl border border-ink-200 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 text-sm font-semibold text-white">{i + 1}</span>
                    <s.icon className="h-5 w-5 text-ink-400" aria-hidden />
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-ink-900">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{s.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function SafetyNotice() {
  return (
    <section id="safety" className="scroll-mt-20 bg-white py-16">
      <div className="container-page">
        <Reveal>
          <div className="mx-auto max-w-3xl rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold">Please read before you start</h2>
            <p className="mt-3 leading-relaxed text-ink-700">
              This version of MedGuard AI is a frontend prototype. Every result you see is synthetic placeholder content, labelled <strong>DEMO DATA — NOT REAL MEDICAL ANALYSIS</strong>.
              It does not check real interactions and must not be used to make any decision about medicines. Always ask a doctor or pharmacist.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-28">
      <Reveal>
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-ink-950 px-6 py-16 text-center sm:px-12">
          <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" aria-hidden />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl" aria-hidden />
          <h2 className="font-display relative mx-auto max-w-2xl text-3xl font-semibold !text-white sm:text-4xl">Try the full workflow with demo data in under two minutes</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-ink-300">Enter a patient, add medications, and explore every screen of the report.</p>
          <div className="relative mt-8 flex justify-center">
            <ButtonLink href="/patient" size="lg" className="!bg-white !text-ink-950 hover:!bg-brand-50">Start a safety check</ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
