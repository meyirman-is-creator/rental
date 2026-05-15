"use client";

import { useCallback, useEffect, useReducer } from "react";
import { enhanceHtmlForMobile } from "@/features/auth/shared/contract-inject";

const cache = new Map<string, string>();

export interface MechanicDocumentSource {
  /** Stable cache key identifying this exact document. */
  key: string;
  /** Loader returning raw HTML. */
  load: () => Promise<string>;
}

export interface UseMechanicDocumentHtmlResult {
  html: string | null;
  loading: boolean;
  error: boolean;
  reload: () => void;
}

interface State {
  reqKey: string | null;
  html: string | null;
  error: boolean;
  tick: number;
}

type Action =
  | { type: "success"; key: string; html: string }
  | { type: "error"; key: string }
  | { type: "reload" };

const INITIAL_STATE: State = {
  reqKey: null,
  html: null,
  error: false,
  tick: 0,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "success":
      return { ...state, reqKey: action.key, html: action.html, error: false };
    case "error":
      return { ...state, reqKey: action.key, html: null, error: true };
    case "reload":
      return { ...state, tick: state.tick + 1 };
    default:
      return state;
  }
}

/**
 * Универсальный загрузчик HTML-договора для механика. Поддерживает любые
 * источники — публичный `/docs/html/...` (через простой fetch) и
 * авторизованный backend-endpoint (через authFetch), скрывая разницу
 * за абстракцией `MechanicDocumentSource`.
 */
export function useMechanicDocumentHtml(
  source: MechanicDocumentSource | null,
): UseMechanicDocumentHtmlResult {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

  const reload = useCallback(() => {
    if (source) cache.delete(source.key);
    dispatch({ type: "reload" });
  }, [source]);

  useEffect(() => {
    if (!source) return;
    if (cache.has(source.key)) return;

    let cancelled = false;
    source
      .load()
      .then((raw) => {
        if (cancelled) return;
        const enhanced = enhanceHtmlForMobile(raw);
        cache.set(source.key, enhanced);
        dispatch({ type: "success", key: source.key, html: enhanced });
      })
      .catch(() => {
        if (cancelled) return;
        dispatch({ type: "error", key: source.key });
      });

    return () => {
      cancelled = true;
    };
  }, [source, state.tick]);

  if (!source) {
    return { html: null, loading: false, error: false, reload };
  }

  const cached = cache.get(source.key);
  if (cached) {
    return { html: cached, loading: false, error: false, reload };
  }

  if (state.reqKey === source.key) {
    return { html: state.html, loading: false, error: state.error, reload };
  }

  return { html: null, loading: true, error: false, reload };
}
