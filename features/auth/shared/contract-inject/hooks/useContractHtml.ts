"use client";

import { useEffect, useState } from "react";
import { injectContractData, type ContractInjectData } from "../inject-contract-data";

export interface UseContractHtmlOptions {
  url: string;
  injectData?: ContractInjectData;
}

export interface UseContractHtmlResult {
  injectedHtml: string | null;
  loading: boolean;
  loadError: boolean;
}

export function useContractHtml({ url, injectData }: UseContractHtmlOptions): UseContractHtmlResult {
  const [rawHtml, setRawHtml] = useState<string | null>(null);
  const [injectedHtml, setInjectedHtml] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(!!injectData);

  useEffect(() => {
    if (!injectData) {
      setRawHtml(null);
      setInjectedHtml(null);
      setLoadError(false);
      setLoading(false);
      return;
    }
    const abortController = new AbortController();
    let cancelled = false;
    setLoading(true);
    setLoadError(false);
    setRawHtml(null);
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
        if (cancelled) return;
        setRawHtml(html);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        if (!cancelled) setLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
      abortController.abort();
    };
  }, [url, injectData]);

  useEffect(() => {
    if (!rawHtml || !injectData) {
      setInjectedHtml(null);
      return;
    }
    setInjectedHtml(injectContractData(rawHtml, injectData));
  }, [rawHtml, injectData]);

  return { injectedHtml, loading, loadError };
}
