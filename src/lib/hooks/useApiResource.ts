"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/http-client";

interface LoadedState<T> {
  token: number;
  data: T | null;
  error: ApiError | null;
}

export function useApiResource<T>(
  loader: (signal: AbortSignal) => Promise<T>,
) {
  const [token, setToken] = useState(0);
  const [state, setState] = useState<LoadedState<T> | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const currentToken = token;

    loader(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ token: currentToken, data, error: null });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;

        setState({
          token: currentToken,
          data: null,
          error:
            error instanceof ApiError
              ? error
              : new ApiError("خطا در دریافت اطلاعات.", 0, "NETWORK_ERROR"),
        });
      });

    return () => controller.abort();
  }, [loader, token]);

  const reload = useCallback(() => setToken((current) => current + 1), []);
  const isCurrent = state !== null && state.token === token;

  return {
    data: isCurrent ? state.data : null,
    error: isCurrent ? state.error : null,
    loading: !isCurrent,
    reload,
  };
}
