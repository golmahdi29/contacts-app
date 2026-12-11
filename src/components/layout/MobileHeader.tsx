"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { buttonStyles } from "@/components/ui/Button";

interface MobileHeaderProps {
  onOpenMenu: () => void;
}

export function MobileHeader({ onOpenMenu }: MobileHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200/80 bg-[#f4f7f5]/85 px-4 py-3 backdrop-blur-lg lg:hidden">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="باز کردن منو"
          className="flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50"
        >
          <Icon name="menu" />
        </button>
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white">
            <Icon name="book" size="sm" />
          </span>
          <span className="text-sm font-extrabold text-slate-900">
            دفترچه مخاطبین
          </span>
        </Link>
      </div>
      <Link
        href="/contacts/new"
        aria-label="افزودن مخاطب"
        className={buttonStyles("primary", "icon", "rounded-xl")}
      >
        <Icon name="plus" />
      </Link>
    </header>
  );
}
