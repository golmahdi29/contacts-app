import { cn } from "@/lib/format";

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block size-5 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent",
        className,
      )}
      role="status"
      aria-label="در حال بارگذاری"
    />
  );
}

export function LoadingBlock({ label = "در حال بارگذاری..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white/60 px-6 py-14 text-center">
      <Spinner />
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}
