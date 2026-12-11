import { cn } from "@/lib/format";
import { Icon, type IconName } from "./Icon";

type StatTone = "emerald" | "sky" | "amber" | "rose";

const tones: Record<StatTone, { icon: string; bar: string }> = {
  emerald: {
    icon: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    bar: "bg-emerald-500",
  },
  sky: {
    icon: "bg-sky-50 text-sky-600 ring-sky-100",
    bar: "bg-sky-500",
  },
  amber: {
    icon: "bg-amber-50 text-amber-600 ring-amber-100",
    bar: "bg-amber-500",
  },
  rose: {
    icon: "bg-rose-50 text-rose-600 ring-rose-100",
    bar: "bg-rose-500",
  },
};

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: IconName;
  tone?: StatTone;
  className?: string;
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "emerald",
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.03]",
        className,
      )}
    >
      <div className={cn("absolute inset-x-0 top-0 h-1", tones[tone].bar)} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            {value}
          </p>
          {hint ? (
            <p className="mt-1 text-[11px] text-slate-400">{hint}</p>
          ) : null}
        </div>
        <span
          className={cn(
            "flex size-11 items-center justify-center rounded-xl ring-1 ring-inset",
            tones[tone].icon,
          )}
        >
          <Icon name={icon} />
        </span>
      </div>
    </div>
  );
}
