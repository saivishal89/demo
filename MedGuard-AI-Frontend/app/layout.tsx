import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AnalysisProvider } from "@/lib/store";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: { default: "MedGuard AI — Medication safety assistant", template: "%s | MedGuard AI" },
  description: "Review a medication list and get a structured safety report. Frontend prototype with synthetic demo data.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#16655f" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg">
          Skip to content
        </a>
        <AnalysisProvider>
          <DemoBanner />
          <Navbar />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
        </AnalysisProvider>
      </body>
    </html>
  );
}
