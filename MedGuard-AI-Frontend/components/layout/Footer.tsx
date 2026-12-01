import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-ink-200 bg-white print:hidden">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-600">
            A medication safety assistant interface. Enter a medication list, optionally attach a prescription, and review a structured safety report.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-ink-900">Product</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-600">
            <li><a className="hover:text-brand-700" href="/#features">Features</a></li>
            <li><a className="hover:text-brand-700" href="/#how-it-works">How it works</a></li>
            <li><Link className="hover:text-brand-700" href="/patient">Start a check</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-ink-900">Steps</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-600">
            <li><Link className="hover:text-brand-700" href="/patient">Patient information</Link></li>
            <li><Link className="hover:text-brand-700" href="/medications">Medications</Link></li>
            <li><Link className="hover:text-brand-700" href="/upload">Prescription upload</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-100">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-ink-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} MedGuard AI. Student project.</p>
          <p>MedGuard AI supports, and never replaces, advice from a doctor or pharmacist.</p>
        </div>
      </div>
    </footer>
  );
}
