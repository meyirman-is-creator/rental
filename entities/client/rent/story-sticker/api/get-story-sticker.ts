import { getRestApiOrigin } from "@/shared/network";
import { authFetch } from "@/entities/auth/session";
import type { FetchStorySticker } from "../model/types";

// GET /api/v2/rentals/{rentalId}/story-sticker?locale=ru
//
// Возвращает PNG-стикер (image/png) с прозрачностью. Что именно приходит
// (completed / in-progress карточка) — решает бэк по статусу аренды;
// фронту не нужно знать эту логику, шлём только rentalId + locale.

export interface StoryStickerBlob {
  blob: Blob;
  /** ObjectURL, готовый к отрисовке в <img>/canvas. Освобождает вызывающий. */
  objectUrl: string;
}

export async function getStoryStickerBlob({
  rentalId,
  locale,
  signal,
}: FetchStorySticker): Promise<StoryStickerBlob> {
  const url = new URL(
    `${getRestApiOrigin()}/api/v2/rentals/${encodeURIComponent(rentalId)}/story-sticker`,
  );
  url.searchParams.set("locale", locale);

  const res = await authFetch(url.toString(), {
    method: "GET",
    signal,
  });
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  return { blob, objectUrl };
}

// URL для десктопного QR — тот же роут /drive/story-sticker, откуда юзер
// сможет доразделиться уже с телефона.
export function buildStoryShareUrl(rentalId: string): string {
  if (typeof window === "undefined") {
    return `/client/rent/${encodeURIComponent(rentalId)}/drive/story-sticker`;
  }
  return `${window.location.origin}/client/rent/${encodeURIComponent(rentalId)}/drive/story-sticker`;
}
