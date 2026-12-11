"use client";

import { Suspense, useState, type ReactNode } from "react";
import { MobileHeader } from "./MobileHeader";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[280px_minmax(0,1fr)]">
      <Suspense
        fallback={
          <div className="sticky top-0 hidden h-dvh border-l border-emerald-950/40 bg-[#0b2a26] lg:block" />
        }
      >
        <Sidebar
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
      </Suspense>
      <div className="flex min-h-dvh flex-col">
        <MobileHeader onOpenMenu={() => setMobileOpen(true)} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
        <footer className="px-4 pb-6 text-center text-[11px] text-slate-400 sm:px-6">
          دفترچه مخاطبین · مدیریت ارتباطات با Next.js و Microsoft SQL Server
        </footer>
      </div>
    </div>
  );
}
