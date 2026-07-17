"use client";

import { useCallback } from "react";
import { toJpeg } from "html-to-image";
import {
  STORY_CANVAS_HEIGHT,
  STORY_CANVAS_WIDTH,
} from "@/entities/client/rent/story-card";

// Оффскрин-рендер карточки в JPEG. Снимаем узел StoryCanvas mode="render"
// в его натуральных 1080×1920 (никакого пиксельного апскейла — pixelRatio=1),
// формат JPEG q=0.9 — совместим с существующим RN-мостом (см. этап 1.1
// research: контракт share_story_image / mimeType image/jpeg).
//
// Почему JPEG, а не PNG:
//   - PNG 1080×1920 base64 ≈ 2-3 МБ строкой, iOS/Android WebView иногда
//     дропает postMessage такого размера (комментарий в старом
//     use-composite-canvas.ts подтверждён проектной практикой).
//   - JPEG q=0.9 ~200-700 КБ; визуально неотличимо от PNG для нашего кейса.
//
// Особенности html-to-image, которые учтены:
//   - backdrop-filter не переносится → мы его и не используем нигде в
//     карточке (плотные полупрозрачные плашки).
//   - Cross-origin картинки требуют CORS-заголовков → у нас фото =
//     objectURL, карта компаса = data-URL: оба без CORS вообще.

export interface RenderCardResult {
  /** data:image/jpeg;base64,... — можно скормить <img>/<a download>. */
  dataUrl: string;
  /** Голый base64 (без префикса data:...) — уходит в RN-мост. */
  base64: string;
  /** File для navigator.share({ files }). */
  file: File;
  width: number;
  height: number;
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  // JPEG base64 — ASCII, atob безопасен. Не используем fetch(dataUrl) —
  // на некоторых WebView он медленнее и иногда падает на очень длинных
  // строках.
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mimeType });
}

export interface UseRenderCardArgs {
  renderRef: React.RefObject<HTMLElement | null>;
}

export function useRenderCard({ renderRef }: UseRenderCardArgs) {
  const render = useCallback(async (): Promise<RenderCardResult> => {
    const node = renderRef.current;
    if (!node) throw new Error("StoryCanvas render node not mounted");

    const dataUrl = await toJpeg(node, {
      quality: 0.9,
      width: STORY_CANVAS_WIDTH,
      height: STORY_CANVAS_HEIGHT,
      pixelRatio: 1,
      // cacheBust:false — исходники (фото/карта) без ETag/CORS-заголовков,
      // cacheBust добавил бы ?t= к data-URL/objectURL и сломал их.
      cacheBust: false,
      backgroundColor: "#000",
    });

    const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, "");
    const blob = base64ToBlob(base64, "image/jpeg");
    const file = new File([blob], "azv-story.jpg", { type: "image/jpeg" });

    return {
      dataUrl,
      base64,
      file,
      width: STORY_CANVAS_WIDTH,
      height: STORY_CANVAS_HEIGHT,
    };
  }, [renderRef]);

  return { render };
}
