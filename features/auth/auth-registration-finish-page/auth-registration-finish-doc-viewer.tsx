"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";
import { useTranslations } from "next-intl";
import {
  injectContractData,
  enhanceHtmlForMobile,
  type ContractInjectData,
} from "./inject-contract-data";
import styles from "./auth-registration-finish-doc-viewer.module.scss";

function useMobileAndWebView() {
  const [isMobile, setIsMobile] = useState(false);
  const [isWebView, setIsWebView] = useState(false);

  useEffect(() => {
    const check = () => {
      if (typeof window === "undefined") return;
      const isMobileDevice = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      );
      const isSmallScreen = window.innerWidth <= 768;
      setIsMobile(isMobileDevice || isSmallScreen);

      const inWebView =
        !!(window as Window & { ReactNativeWebView?: unknown }).ReactNativeWebView ||
        !!(window as Window & { webkit?: { messageHandlers?: unknown } }).webkit?.messageHandlers ||
        /wv|WebView/i.test(navigator.userAgent);
      setIsWebView(inWebView);
    };

    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return { isMobile, isWebView };
}

export function AuthRegistrationFinishDocViewer({
  url,
  title,
  onClose,
  injectData,
}: {
  url: string;
  title: string;
  onClose: () => void;
  /** When provided, HTML is fetched and placeholders are replaced with this data (e.g. for main_contract.html). */
  injectData?: ContractInjectData;
}) {
  const tCommon = useTranslations("common.actions");
  const { isMobile, isWebView } = useMobileAndWebView();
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
  }, [url]);

  useEffect(() => {
    if (!rawHtml || !injectData) {
      setInjectedHtml(null);
      return;
    }
    setInjectedHtml(injectContractData(rawHtml, injectData));
  }, [rawHtml, injectData]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const useInjectedContent = Boolean(injectData);
  /** On mobile/WebView, render HTML directly to avoid iframe/srcdoc issues (like azv-webview). */
  const useDirectHtml = useInjectedContent && (isMobile || isWebView);
  const iframeSrc = useInjectedContent ? undefined : url;
  const iframeSrcdoc = useInjectedContent ? injectedHtml ?? undefined : undefined;

  const content = (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>{title}</h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={tCommon("close")}
          >
            <MdClose size={24} aria-hidden />
          </button>
        </div>
        <div className={styles.body}>
          {loading && (
            <div className={styles.loading}>
              <span>Загрузка…</span>
            </div>
          )}
          {loadError && (
            <div className={styles.loadError}>
              <span>Ошибка загрузки документа</span>
            </div>
          )}
          {!loading && !loadError &&
            (useDirectHtml && injectedHtml ? (
              <div
                className={styles.docContent}
                style={{
                  WebkitOverflowScrolling: "touch",
                  WebkitTransform: "translate3d(0,0,0)",
                  transform: "translate3d(0,0,0)",
                }}
                dangerouslySetInnerHTML={{
                  __html: enhanceHtmlForMobile(injectedHtml),
                }}
              />
            ) : (
              <iframe
                src={iframeSrc}
                srcDoc={iframeSrcdoc}
                title={title}
                className={styles.iframe}
              />
            ))}
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
