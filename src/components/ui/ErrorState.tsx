import { Button } from "./Button";
import { Icon } from "./Icon";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = "دریافت اطلاعات ناموفق بود",
  description = "ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.",
  onRetry,
  retryLabel = "تلاش دوباره",
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-100 bg-rose-50/50 px-6 py-12 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
        <Icon name="alert" size="lg" />
      </div>
      <h3 className="text-base font-bold text-slate-800">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-slate-500">
        {description}
      </p>
      {onRetry ? (
        <Button variant="secondary" className="mt-5" onClick={onRetry}>
          <Icon name="refresh" size="sm" />
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
