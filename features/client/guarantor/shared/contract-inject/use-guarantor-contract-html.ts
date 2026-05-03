"use client";

import { useEffect, useMemo, useReducer } from "react";
import {
  injectGuarantorContractData,
  type GuarantorContractInjectData,
} from "./inject-guarantor-data";

interface UseGuarantorContractHtmlParams {
  url: string;
  /** Если false — не фетчим (для PDF/iframe-фолбэка). */
  enabled: boolean;
  /** Если задано — после загрузки в HTML подставляются плейсхолдеры. */
  injectData: GuarantorContractInjectData | null;
}

interface UseGuarantorContractHtmlResult {
  /** Готовый HTML (с подстановкой если injectData задан). */
  html: string | null;
  loading: boolean;
  loadError: boolean;
}

type FetchState = {
  rawHtml: string | null;
  loading: boolean;
  loadError: boolean;
};

type FetchAction =
  | { type: "start" }
  | { type: "success"; html: string }
  | { type: "error" }
  | { type: "reset" };

const INITIAL: FetchState = { rawHtml: null, loading: false, loadError: false };

function reducer(state: FetchState, action: FetchAction): FetchState {
  switch (action.type) {
    case "start":
      return { rawHtml: null, loading: true, loadError: false };
    case "success":
      return { rawHtml: action.html, loading: false, loadError: false };
    case "error":
      return { rawHtml: null, loading: false, loadError: true };
    case "reset":
      return INITIAL;
    default:
      return state;
  }
}

export function useGuarantorContractHtml({
  url,
  enabled,
  injectData,
}: UseGuarantorContractHtmlParams): UseGuarantorContractHtmlResult {
  const [state, dispatch] = useReducer(reducer, INITIAL);

  useEffect(() => {
    if (!enabled) {
      dispatch({ type: "reset" });
      return;
    }
    const abortController = new AbortController();
    let cancelled = false;
    dispatch({ type: "start" });
    fetch(url, {
      method: "GET",
      headers: { Accept: "text/html" },
      cache: "no-cache",
      signal: abortController.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.text();
      })
      .then((html) => {
        if (!cancelled) dispatch({ type: "success", html });
      })
      .catch((err: unknown) => {
        if ((err as { name?: string })?.name === "AbortError") return;
        if (!cancelled) dispatch({ type: "error" });
      });
    return () => {
      cancelled = true;
      abortController.abort();
    };
  }, [url, enabled]);

  const html = useMemo(() => {
    if (!state.rawHtml) return null;
    if (!injectData) return state.rawHtml;
    return injectGuarantorContractData(state.rawHtml, injectData);
  }, [state.rawHtml, injectData]);

  return { html, loading: state.loading, loadError: state.loadError };
}
