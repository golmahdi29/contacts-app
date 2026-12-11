import { forwardRef, useId } from "react";
import type {
  InputHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/format";
import { Icon, type IconName } from "./Icon";

interface CommonFieldProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  containerClassName?: string;
}

interface InputProps
  extends CommonFieldProps,
    InputHTMLAttributes<HTMLInputElement> {
  icon?: IconName;
  ltr?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      label,
      error,
      hint,
      required,
      containerClassName,
      icon,
      ltr,
      className,
      id,
      ...props
    },
    ref,
  ) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const descriptionId = `${inputId}-description`;

    return (
      <div className={containerClassName}>
        <label
          htmlFor={inputId}
          className="mb-1.5 flex items-center gap-1 text-sm font-medium text-slate-700"
        >
          {label}
          {required ? <span className="text-rose-500">*</span> : null}
        </label>
        <div className="relative">
          {icon ? (
            <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Icon name={icon} size="sm" />
            </span>
          ) : null}
          <input
            ref={ref}
            id={inputId}
            dir={ltr ? "ltr" : undefined}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error || hint ? descriptionId : undefined
            }
            className={cn(
              "h-11 w-full rounded-xl border bg-white/90 px-3.5 text-sm text-slate-800 shadow-sm transition outline-none placeholder:text-slate-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10",
              icon && "ps-10",
              ltr && "text-left",
              error
                ? "border-rose-300 focus:border-rose-400 focus:ring-rose-500/10"
                : "border-slate-200",
              className,
            )}
            {...props}
          />
        </div>
        {error ? (
          <p id={descriptionId} className="mt-1.5 text-xs leading-5 text-rose-600">
            {error}
          </p>
        ) : hint ? (
          <p id={descriptionId} className="mt-1.5 text-xs leading-5 text-slate-500">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);

interface TextareaProps
  extends CommonFieldProps,
    TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      label,
      error,
      hint,
      required,
      containerClassName,
      className,
      id,
      rows = 3,
      ...props
    },
    ref,
  ) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const descriptionId = `${inputId}-description`;

    return (
      <div className={containerClassName}>
        <label
          htmlFor={inputId}
          className="mb-1.5 flex items-center gap-1 text-sm font-medium text-slate-700"
        >
          {label}
          {required ? <span className="text-rose-500">*</span> : null}
        </label>
        <textarea
          ref={ref}
          id={inputId}
          rows={rows}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? descriptionId : undefined}
          className={cn(
            "w-full resize-y rounded-xl border bg-white/90 px-3.5 py-3 text-sm leading-6 text-slate-800 shadow-sm transition outline-none placeholder:text-slate-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10",
            error
              ? "border-rose-300 focus:border-rose-400 focus:ring-rose-500/10"
              : "border-slate-200",
            className,
          )}
          {...props}
        />
        {error ? (
          <p id={descriptionId} className="mt-1.5 text-xs leading-5 text-rose-600">
            {error}
          </p>
        ) : hint ? (
          <p id={descriptionId} className="mt-1.5 text-xs leading-5 text-slate-500">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);
