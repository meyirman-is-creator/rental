// Мост Web → Native для стори-шеринга внутри приложения.
//
// Контракт (Web → Native), зафиксирован. Натив ждёт ровно это:
//   window.ReactNativeWebView.postMessage(JSON.stringify({
//     type: "share_story_image",
//     payload: { imageBase64, mimeType: "image/jpeg", rentalId, channel: "story" }
//   }))
//
// Обратно (Native → Web): натив диспатчит CustomEvent("shareStoryResult")
// на window с detail = { status: "shared" | "dismissed" | "error" }.
// В WebView-ветке фича ждёт РОВНО этот event — не polling'ит и не таймаутит
// navigator.share (его в WebView нет / он нестабилен с файлами в WKWebView).

import type { StoryChannel, StoryShareStatus } from "@/entities/client/rent/story-sticker";

/** Целевое приложение/формат шеринга. Натив-сторона может использовать
 *  для роутинга в конкретную библиотеку (Instagram Stories API,
 *  WhatsApp share extension), либо fallback'ить в системный share sheet
 *  (expo-sharing) для неизвестных значений. */
export type ShareTarget =
  | "instagram_stories"
  | "instagram_post"
  | "instagram_reels"
  | "whatsapp_status"
  | "system";

declare global {
  interface Window {
    ReactNativeWebView?: {
      postMessage: (payload: string) => void;
    };
  }
}

export const SHARE_STORY_EVENT = "shareStoryResult";

export interface SendToNativeArgs {
  imageBase64: string;
  mimeType: "image/jpeg";
  rentalId: string;
  channel: StoryChannel;
  /** Опционально: конкретная цель шеринга. Если натив-сторона старая
   *  и поля не знает — упадёт в expo-sharing (системный share sheet). */
  target?: ShareTarget;
}

export interface ShareStoryResultDetail {
  status: StoryShareStatus;
}

export function isInReactNativeWebView(): boolean {
  return typeof window !== "undefined" && !!window.ReactNativeWebView;
}

export function sendShareStoryToNative(args: SendToNativeArgs): void {
  if (!isInReactNativeWebView()) {
    throw new Error("[share-story] Not inside ReactNativeWebView");
  }
  const payload = JSON.stringify({
    type: "share_story_image",
    payload: args,
  });
  window.ReactNativeWebView!.postMessage(payload);
}

// Одноразовая подписка: ждём shareStoryResult от натива и резолвим статус.
// При unmount вызывающий должен отменить подписку через возвращённый
// dispose(). Если натив не ответил вовсе, вызывающий кладёт таймаут сам.
export function subscribeShareStoryResult(
  onResult: (detail: ShareStoryResultDetail) => void,
): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: Event) => {
    const detail = (e as CustomEvent<ShareStoryResultDetail>).detail;
    if (detail && typeof detail.status === "string") {
      onResult(detail);
    }
  };
  window.addEventListener(SHARE_STORY_EVENT, handler as EventListener);
  return () => window.removeEventListener(SHARE_STORY_EVENT, handler as EventListener);
}
