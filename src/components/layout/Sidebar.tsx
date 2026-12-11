"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";
import { isNavItemActive, navItems } from "./nav-items";

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 px-2">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3"
        >
          <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lg shadow-emerald-950/30">
            <Icon name="book" size="lg" strokeWidth={1.9} />
          </span>
          <span>
            <span className="block text-base font-extrabold tracking-tight text-white">
              دفترچه مخاطبین
            </span>
            <span className="mt-0.5 block text-[11px] text-emerald-200/70">
              مدیریت هوشمند ارتباطات
            </span>
          </span>
        </Link>

        {onNavigate ? (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="بستن منو"
            className="rounded-xl p-2 text-emerald-100/70 transition hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" />
          </button>
        ) : null}
      </div>

      <div className="mx-2 my-6 h-px bg-white/10" />

      <nav aria-label="ناوبری اصلی" className="space-y-1.5">
        {navItems.map((item) => {
          const active = isNavItemActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition",
                active
                  ? "bg-white/12 text-white shadow-sm ring-1 ring-white/10"
                  : "text-emerald-100/65 hover:bg-white/5 hover:text-white",
              )}
            >
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-lg transition",
                  active
                    ? "bg-emerald-400 text-emerald-950"
                    : "bg-white/5 text-emerald-200/80 group-hover:bg-white/10 group-hover:text-white",
                )}
              >
                <Icon name={item.icon} size="sm" />
              </span>
              {item.label}
              {active ? (
                <span className="ms-auto size-1.5 rounded-full bg-emerald-300" />
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 pt-6">
        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
          <div className="flex items-center gap-2 text-emerald-200">
            <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_0_3px_rgba(52,211,153,0.15)]" />
            <span className="text-xs font-semibold">پایگاه داده SQL Server</span>
          </div>
          <p className="mt-2 text-[11px] leading-5 text-emerald-100/50">
            همه اطلاعات به‌صورت امن در پایگاه داده ذخیره می‌شوند.
          </p>
        </div>
        <p className="px-2 text-center text-[10px] text-emerald-100/35">
          نسخه ۱.۰ · ساخته‌شده با Next.js
        </p>
      </div>
    </div>
  );
}

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-l border-emerald-950/40 bg-[#0b2a26] px-4 py-6 lg:flex">
        <SidebarContent />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            tabIndex={-1}
            aria-label="بستن منو"
            onClick={onCloseMobile}
            className="absolute inset-0 cursor-default bg-slate-950/55 backdrop-blur-sm"
          />
          <aside className="animate-drawer-in absolute inset-y-0 right-0 flex w-72 max-w-[86vw] flex-col overflow-y-auto bg-[#0b2a26] px-4 py-6 shadow-2xl">
            <SidebarContent onNavigate={onCloseMobile} />
          </aside>
        </div>
      ) : null}
    </>
  );
}
