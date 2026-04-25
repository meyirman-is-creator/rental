"use client";

import { useCallback, useEffect, useReducer } from "react";
import { enhanceHtmlForMobile } from "@/features/auth/shared/contract-inject";

const cache = new Map<string, string>();

export interface UseTermsDocumentHtmlResult {
  html: string | null;
  loading: boolean;
  error: boolean;
  reload: () => void;
}

interface State {
  reqUrl: string | null;
  html: string | null;
  error: boolean;
  tick: number;
}

type Action =
  | { type: "success"; url: string; html: string }
  | { type: "error"; url: string }
  | { type: "reload" };

const INITIAL_STATE: State = {
  reqUrl: null,
  html: null,
  error: false,
  tick: 0,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "success":
      return { ...state, reqUrl: action.url, html: action.html, error: false };
    case "error":
      return { ...state, reqUrl: action.url, html: null, error: true };
    case "reload":
      return { ...state, tick: state.tick + 1 };
    default:
      return state;
  }
}

export function useTermsDocumentHtml(
  url: string | null,
): UseTermsDocumentHtmlResult {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

  const reload = useCallback(() => {
    if (url) cache.delete(url);
    dispatch({ type: "reload" });
  }, [url]);

  useEffect(() => {
    if (!url) return;
    if (cache.has(url)) return;

    const controller = new AbortController();
    let cancelled = false;

    fetch(url, {
      method: "GET",
      headers: { Accept: "text/html" },
      cache: "no-cache",
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.text();
      })
      .then((raw) => {
        if (cancelled) return;
        const enhanced = enhanceHtmlForMobile(raw);
        cache.set(url, enhanced);
        dispatch({ type: "success", url, html: enhanced });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (
          err &&
          typeof err === "object" &&
          (err as { name?: string }).name === "AbortError"
        )
          return;
        dispatch({ type: "error", url });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [url, state.tick]);

  if (!url) {
    return { html: null, loading: false, error: false, reload };
  }

  const cached = cache.get(url);
  if (cached) {
    return { html: cached, loading: false, error: false, reload };
  }

  if (state.reqUrl === url) {
    return { html: state.html, loading: false, error: state.error, reload };
  }

  return { html: null, loading: true, error: false, reload };
}
