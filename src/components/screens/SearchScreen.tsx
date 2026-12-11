"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Contact } from "@/domain/contact";
import { ApiError, contactsApi } from "@/lib/http-client";
import { cn, formatNumber } from "@/lib/format";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingBlock } from "@/components/ui/Spinner";
import { ContactTable } from "@/components/contacts/ContactTable";

const SUGGESTIONS = ["۰۹۱۲", "تهران", "gmail", "مهندس", "۰۲۱"];

interface SearchState {
  term: string;
  results: Contact[];
  error: string | null;
  loading: boolean;
}

const initialState: SearchState = {
  term: "",
  results: [],
  error: null,
  loading: false,
};

export function SearchScreen() {
  const [query, setQuery] = useState("");
  const [retryToken, setRetryToken] = useState(0);
  const [state, setState] = useState<SearchState>(initialState);
  const trimmedQuery = query.trim();

  useEffect(() => {
    if (!trimmedQuery) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setState({
        term: trimmedQuery,
        results: [],
        error: null,
        loading: true,
      });

      contactsApi
        .search(trimmedQuery, controller.signal)
        .then((results) => {
          if (!controller.signal.aborted) {
            setState({
              term: trimmedQuery,
              results,
              error: null,
              loading: false,
            });
          }
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          setState({
            term: trimmedQuery,
            results: [],
            error:
              error instanceof ApiError
                ? error.message
                : "ارتباط با سرور برقرار نشد.",
            loading: false,
          });
        });
    }, 350);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [trimmedQuery, retryToken]);

  const isCurrentTerm = state.term === trimmedQuery;
  const isSearching =
    trimmedQuery.length > 0 && (!isCurrentTerm || state.loading);
  const results = isCurrentTerm ? state.results : [];
  const error = isCurrentTerm ? state.error : null;

  const retry = () => {
    setState(initialState);
    setRetryToken((current) => current + 1);
  };

  return (
    <>
      <PageHeader
        eyebrow="جست‌وجوی پیشرفته"
        title="جست‌وجوی مخاطبین"
        description="با نام، شماره تلفن، ایمیل، نشانی یا توضیحات، مخاطب موردنظر را پیدا کنید."
        actions={
          <Link href="/contacts" className={buttonStyles("secondary", "md")}>
            <Icon name="users" size="sm" />
            فهرست مخاطبین
          </Link>
        }
      />

      <Card className="overflow-visible p-4 sm:p-5">
        <label htmlFor="contact-search" className="sr-only">
          جست‌وجو در مخاطبین
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-slate-400">
            <Icon name="search" />
          </span>
          <input
            id="contact-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="مثلاً: علی، ۰۹۱۲۳۴۵۶۷۸۹، تهران..."
            autoComplete="off"
            className="h-14 w-full rounded-2xl border border-slate-200 bg-white ps-12 pe-12 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="پاک کردن جست‌وجو"
              className="absolute end-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <Icon name="close" size="sm" />
            </button>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-400">پیشنهاد:</span>
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setQuery(suggestion)}
              className={cn(
                "rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-500 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700",
              )}
            >
              {suggestion}
            </button>
          ))}
        </div>
      </Card>

      <div className="mt-5">
        {!trimmedQuery ? (
          <EmptyState
            icon="search"
            title="عبارت جست‌وجو را وارد کنید"
            description="جست‌وجو در نام، شماره تلفن، ایمیل، نشانی و توضیحات انجام می‌شود."
          />
        ) : null}

        {trimmedQuery && isSearching ? (
          <LoadingBlock label="در حال جست‌وجو..." />
        ) : null}

        {trimmedQuery && !isSearching && error ? (
          <ErrorState
            title="جست‌وجو ناموفق بود"
            description={error}
            onRetry={retry}
          />
        ) : null}

        {trimmedQuery && !isSearching && !error && results.length === 0 ? (
          <EmptyState
            icon="search"
            title="نتیجه‌ای پیدا نشد"
            description={`برای «${trimmedQuery}» مخاطبی یافت نشد. عبارت دیگری را امتحان کنید.`}
          />
        ) : null}

        {trimmedQuery && !isSearching && !error && results.length > 0 ? (
          <div className="animate-fade-up space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-500">
                {formatNumber(results.length)} نتیجه برای «{trimmedQuery}»
              </p>
              <Button variant="ghost" size="sm" onClick={() => setQuery("")}>
                <Icon name="close" size="sm" />
                پاک کردن
              </Button>
            </div>
            <Card className="overflow-hidden">
              <ContactTable contacts={results} />
            </Card>
          </div>
        ) : null}
      </div>
    </>
  );
}
