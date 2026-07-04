"use client";

import { useCallback, useState } from "react";
import { useLocale } from "next-intl";
import {
  submitAppFeedback,
  type AppFeedbackCreatePayload,
  type AppFeedbackLocale,
  type AppFeedbackPlatform,
  type AppFeedbackResponse,
} from "@/entities/client/rent/drive/app-feedback";

// `NEXT_PUBLIC_APP_VERSION` пробрасывается в build-time (см. next.config).
// Fallback — статичная строка, чтобы всегда что-то шло на бэк.
const APP_VERSION =
  process.env.NEXT_PUBLIC_APP_VERSION ?? "web-unknown";

interface Args {
  rating: number;
  comment?: string;
  /** SID активной аренды, если фидбек сабмитится с complete-step. */
  rentalId?: string | null;
}

interface State {
  pending: boolean;
  error: string | null;
  result: AppFeedbackResponse | null;
}

// Хук берёт rating/comment/rentalId от вызывающей стороны и сам
// добирает клиентский контекст (platform/os/locale) — форме об этом
// знать не надо.
export function useSubmitAppFeedback() {
  const locale = useLocale();
  const [state, setState] = useState<State>({
    pending: false,
    error: null,
    result: null,
  });

  const run = useCallback(
    async ({ rating, comment, rentalId }: Args): Promise<boolean> => {
      setState({ pending: true, error: null, result: null });
      const ctx = readClientContext();
      const payload: AppFeedbackCreatePayload = {
        rating,
        comment: comment?.trim() || undefined,
        rental_id: rentalId ?? undefined,
        app_version: APP_VERSION,
        platform: ctx.platform,
        os_version: ctx.os_version,
        device_model: ctx.device_model,
        locale: normalizeLocale(locale),
      };
      try {
        const result = await submitAppFeedback(payload);
        setState({ pending: false, error: null, result });
        return true;
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        setState({ pending: false, error: message, result: null });
        return false;
      }
    },
    [locale],
  );

  return { run, ...state };
}

interface ClientContext {
  platform?: AppFeedbackPlatform;
  os_version?: string;
  device_model?: string;
}

// Простая эвристика по user-agent'у: iOS/Android детектим по фрагментам,
// всё остальное — 'web'. Точная модель девайса из UA не парсится
// (Android UA сильно фрагментирован), поэтому отдаём короткую строку.
function readClientContext(): ClientContext {
  if (typeof navigator === "undefined") return {};
  const ua = navigator.userAgent;
  let platform: AppFeedbackPlatform = "web";
  let osVersion: string | undefined;
  let deviceModel: string | undefined;

  if (/iP(hone|ad|od)/i.test(ua)) {
    platform = "ios";
    const m = ua.match(/OS (\d+_\d+(?:_\d+)?)/);
    if (m) osVersion = m[1].replace(/_/g, ".");
    const dm = ua.match(/(iPhone|iPad|iPod)/i);
    if (dm) deviceModel = dm[1];
  } else if (/Android/i.test(ua)) {
    platform = "android";
    const m = ua.match(/Android (\d+(?:\.\d+)*)/);
    if (m) osVersion = m[1];
    const dm = ua.match(/;\s*([^;)]+)\s+Build\//);
    if (dm) deviceModel = dm[1].trim().slice(0, 128);
  } else {
    // Web: не пишем device_model — он тут не смысловой. os_version —
    // короткая пометка платформы (Windows / macOS / Linux) без версии.
    const m = ua.match(/\((Win|Mac|Linux)[^)]*\)/);
    if (m) osVersion = m[1] === "Win" ? "Windows" : m[1] === "Mac" ? "macOS" : "Linux";
  }

  return { platform, os_version: osVersion, device_model: deviceModel };
}

function normalizeLocale(locale: string): AppFeedbackLocale | undefined {
  const short = locale.slice(0, 2).toLowerCase();
  if (short === "ru" || short === "kz" || short === "en" || short === "zh") {
    return short;
  }
  return undefined;
}
