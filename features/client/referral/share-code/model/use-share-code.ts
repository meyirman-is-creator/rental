"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ShareStatus = "idle" | "copied" | "shared" | "error";

interface UseShareCodeParams {
  code: string;
  shareUrl: string;
  shareText: string;
  shareTitle?: string;
}

export interface UseShareCodeResult {
  status: ShareStatus;
  canNativeShare: boolean;
  share: () => Promise<void>;
  copy: () => Promise<void>;
  reset: () => void;
}

export function useShareCode({
  code,
  shareUrl,
  shareText,
  shareTitle,
}: UseShareCodeParams): UseShareCodeResult {
  const [status, setStatus] = useState<ShareStatus>("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  const scheduleReset = useCallback(() => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setStatus("idle"), 1800);
  }, []);

  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const copy = useCallback(async () => {
    try {
      const value = code || shareUrl;
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else if (typeof document !== "undefined") {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.setAttribute("readonly", "");
        ta.style.position = "absolute";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setStatus("copied");
      scheduleReset();
    } catch {
      setStatus("error");
      scheduleReset();
    }
  }, [code, shareUrl, scheduleReset]);

  const share = useCallback(async () => {
    if (!canNativeShare) {
      await copy();
      return;
    }
    try {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: shareUrl,
      });
      setStatus("shared");
      scheduleReset();
    } catch (err) {
      // AbortError = user dismissed; treat as no-op.
      if (err instanceof Error && err.name === "AbortError") return;
      setStatus("error");
      scheduleReset();
    }
  }, [canNativeShare, copy, shareText, shareTitle, shareUrl, scheduleReset]);

  const reset = useCallback(() => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    setStatus("idle");
  }, []);

  return { status, canNativeShare, share, copy, reset };
}
