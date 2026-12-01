"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Activity, LayoutDashboard, PlusCircle, ShieldCheck } from "lucide-react";

import { getHealth, isDemoModeEnabled } from "@/lib/api";
import type { HealthResponse } from "@/types/api";

export function Navbar() {
  const pathname = usePathname();
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setInterval> | null = null;

    const checkHealth = () => {
      getHealth()
        .then((res) => {
          if (!active) return;
          setHealth(res);
          setOffline(false);
          if (timer) {
            clearInterval(timer);
            timer = null;
          }
        })
        .catch(() => {
          if (!active) return;
          setOffline(true);
        });
    };

    checkHealth();
    timer = setInterval(checkHealth, 4000);

    return () => {
      active = false;
      if (timer) clearInterval(timer);
    };
  }, []);

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/check", label: "New Safety Check", icon: PlusCircle },
  ];

  const demoMode = isDemoModeEnabled();

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="h-9 w-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-sm group-hover:bg-teal-700 transition-colors">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="font-bold text-slate-900 tracking-tight text-base block">
              MedGuard AI
            </span>
            <p className="hidden md:block text-[11px] text-slate-500 leading-none">
              Medication Safety Companion
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith("/check");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-teal-50 text-teal-800 border border-teal-200"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          {demoMode && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
              Demo Mode
            </span>
          )}
          {health && !offline ? (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-800 border border-teal-200"
              title={`${health.reference_coverage.medicines} medicines · ${health.reference_coverage.interactions} interactions`}
            >
              <Activity className="h-3.5 w-3.5 text-teal-600" />
              API Connected ({health.reference_coverage.medicines} meds)
            </span>
          ) : offline ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              Backend Offline
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200">
              Checking API...
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
