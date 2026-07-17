"use client";

// Хук стори-шеринга: ТРИ ветки, порядок детекта строго:
//   (а) ReactNativeWebView → postMessage в натив, результат ждём через
//       CustomEvent shareStoryResult. navigator.share НЕ вызываем.
//   (б) navigator.canShare({ files }) === true → мобильный браузер →
//       navigator.share({ files }).
//   (в) иначе → десктоп → скачиваем картинку + показываем QR на текущий URL.
//
// Причина строгого порядка:
// - navigator.share в Android WebView отсутствует;
// - в iOS WKWebView он есть, но с files ведёт себя нестабильно;
// - внутри приложения шеринг делает натив (RN-мост), это надёжнее и
//   позволяет отдать пользователю нативный share-sheet сразу с Instagram
//   / WhatsApp.

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  StoryChannel,
  StoryShareStatus,
} from "@/entities/client/rent/story-sticker";
import { trackShareStory } from "../lib/analytics";
import {
  isInReactNativeWebView,
  sendShareStoryToNative,
  subscribeShareStoryResult,
  type ShareTarget,
} from "../lib/rn-bridge";
import type { CompositeResult } from "./use-composite-canvas";

export type ShareStorySurface =
  | "native_webview"
  | "web_share"
  | "desktop_fallback";

export interface ShareStoryArgs {
  rentalId: string;
  channel?: StoryChannel;
  backgroundPresetId: string;
  composite: CompositeResult;
  /** URL для десктопного QR-фолбэка. */
  desktopShareUrl: string;
  /** Имя файла для десктопного download-фолбэка. */
  downloadFilename?: string;
  /** Куда шерить: Instagram Stories/Post/Reels, WhatsApp Status, или
   *  системный share sheet. Прокидывается натив-стороне через RN-мост. */
  target?: ShareTarget;
}

export interface ShareStoryResult {
  status: StoryShareStatus;
  surface: ShareStorySurface;
}

interface UseShareStoryState {
  pending: boolean;
  lastResult: ShareStoryResult | null;
  /** true в десктопной ветке — вызывающий рендерит QR + download. */
  desktopFallback: {
    url: string;
    downloadHref: string;
    downloadFilename: string;
  } | null;
}

const NATIVE_TIMEOUT_MS = 60_000; // натив может держать share-sheet минуту

export function useShareStory() {
  const [state, setState] = useState<UseShareStoryState>({
    pending: false,
    lastResult: null,
    desktopFallback: null,
  });
  // pending-мутация одна за раз, но unmount может убить компонент раньше
  // ответа от натива — храним резолвер, чтобы отменить его.
  const pendingResolveRef = useRef<((r: ShareStoryResult) => void) | null>(null);

  useEffect(() => {
    return () => {
      pendingResolveRef.current = null;
    };
  }, []);

  const share = useCallback(
    async (args: ShareStoryArgs): Promise<ShareStoryResult> => {
      const {
        rentalId,
        channel = "story",
        backgroundPresetId,
        composite,
        desktopShareUrl,
        downloadFilename = "azv-story.jpg",
        target,
      } = args;

      setState((s) => ({ ...s, pending: true, desktopFallback: null }));

      const finish = (
        surface: ShareStorySurface,
        status: StoryShareStatus,
      ): ShareStoryResult => {
        const result: ShareStoryResult = { status, surface };
        trackShareStory({
          channel,
          status,
          rental_id: rentalId,
          background_preset_id: backgroundPresetId,
          surface,
        });
        setState((s) => ({ ...s, pending: false, lastResult: result }));
        return result;
      };

      // (а) RN WebView
      if (isInReactNativeWebView()) {
        try {
          sendShareStoryToNative({
            imageBase64: composite.base64,
            mimeType: "image/jpeg",
            rentalId,
            channel,
            target,
          });
        } catch {
          return finish("native_webview", "error");
        }

        const result = await new Promise<ShareStoryResult>((resolve) => {
          pendingResolveRef.current = resolve;
          const timer = window.setTimeout(() => {
            pendingResolveRef.current = null;
            unsubscribe();
            resolve({ status: "dismissed", surface: "native_webview" });
          }, NATIVE_TIMEOUT_MS);
          const unsubscribe = subscribeShareStoryResult((detail) => {
            window.clearTimeout(timer);
            unsubscribe();
            if (!pendingResolveRef.current) return;
            pendingResolveRef.current = null;
            resolve({ status: detail.status, surface: "native_webview" });
          });
        });

        return finish(result.surface, result.status);
      }

      // (б) navigator.share с файлом
      const nav = typeof navigator !== "undefined" ? navigator : null;
      const canShareFile =
        !!nav?.canShare && nav.canShare({ files: [composite.file] });
      if (canShareFile && nav?.share) {
        try {
          await nav.share({ files: [composite.file] });
          return finish("web_share", "shared");
        } catch (err) {
          const aborted =
            err instanceof DOMException &&
            (err.name === "AbortError" || err.message === "AbortError");
          return finish("web_share", aborted ? "dismissed" : "error");
        }
      }

      // (в) десктоп: скачиваем + отдаём URL для QR
      setState((s) => ({
        ...s,
        pending: false,
        desktopFallback: {
          url: desktopShareUrl,
          downloadHref: composite.dataUrl,
          downloadFilename,
        },
      }));
      // на десктопе финальный статус клиент выставит сам после скачивания
      // — здесь просто фиксируем «показали фолбэк».
      const desktopResult = finish("desktop_fallback", "shared");
      return desktopResult;
    },
    [],
  );

  const resetDesktopFallback = useCallback(() => {
    setState((s) => ({ ...s, desktopFallback: null }));
  }, []);

  return {
    share,
    resetDesktopFallback,
    pending: state.pending,
    lastResult: state.lastResult,
    desktopFallback: state.desktopFallback,
  };
}
