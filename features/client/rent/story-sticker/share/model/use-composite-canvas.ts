"use client";

// Композит стори: рисуем фон (солид / градиент) на canvas 1080x1920,
// поверх кладём PNG-стикер с бэка, кодируем результат в JPEG (~0.9).
//
// Почему JPEG, а не PNG (см. требование из ТЗ):
// - после фона прозрачность не нужна;
// - PNG 1080x1920 в base64 → 2-3 МБ строкой через RN-мост;
// - на iOS/Android WebView строка такого размера постмессагится с
//   заметным лагом, а иногда просто дропается.
// quality=0.9 даёт ~200-350 кБ и визуально неотличимо от PNG.

import { useCallback, useRef } from "react";
import type { StoryBackgroundPreset } from "@/entities/client/rent/story-sticker";
import {
  STORY_CANVAS_WIDTH,
  STORY_CANVAS_HEIGHT,
} from "@/entities/client/rent/story-sticker";

const JPEG_QUALITY = 0.9;

export interface CompositeArgs {
  /** ObjectURL стикера (см. getStoryStickerBlob().objectUrl). */
  stickerUrl: string;
  background: StoryBackgroundPreset;
}

export interface CompositeResult {
  /** data:image/jpeg;base64,... — можно скормить <img> / <a download>. */
  dataUrl: string;
  /** Только payload без префикса — идёт через RN-мост в натив. */
  base64: string;
  /** File-объект для navigator.share(files). */
  file: File;
  width: number;
  height: number;
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load sticker image"));
    img.src = src;
  });
}

function fillBackground(
  ctx: CanvasRenderingContext2D,
  bg: StoryBackgroundPreset,
  width: number,
  height: number,
): void {
  const shape = bg.canvas;
  if (shape.kind === "solid") {
    ctx.fillStyle = shape.color;
    ctx.fillRect(0, 0, width, height);
    return;
  }
  // Градиент: строим по углу вокруг центра холста.
  const angleRad = ((shape.angle - 90) * Math.PI) / 180;
  const cx = width / 2;
  const cy = height / 2;
  const len = Math.max(width, height);
  const dx = (Math.cos(angleRad) * len) / 2;
  const dy = (Math.sin(angleRad) * len) / 2;
  const gradient = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
  for (const stop of shape.stops) {
    gradient.addColorStop(stop.offset, stop.color);
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function drawStickerCentered(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
): void {
  // Стикер занимает не более 82% ширины / 78% высоты, сохраняя пропорции.
  // Центрируем и слегка сдвигаем вверх (0.46 * height) — чтобы под ним
  // оставалось место для UI сториз-приложений (бренд-плашка, кнопки).
  const maxW = canvasWidth * 0.82;
  const maxH = canvasHeight * 0.78;
  const ratio = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
  const w = img.naturalWidth * ratio;
  const h = img.naturalHeight * ratio;
  const x = (canvasWidth - w) / 2;
  const y = canvasHeight * 0.46 - h / 2;
  ctx.drawImage(img, x, y, w, h);
}

export function useCompositeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const compose = useCallback(
    async ({ stickerUrl, background }: CompositeArgs): Promise<CompositeResult> => {
      const canvas = canvasRef.current ?? document.createElement("canvas");
      canvas.width = STORY_CANVAS_WIDTH;
      canvas.height = STORY_CANVAS_HEIGHT;

      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");

      fillBackground(ctx, background, STORY_CANVAS_WIDTH, STORY_CANVAS_HEIGHT);

      const sticker = await loadImage(stickerUrl);
      drawStickerCentered(ctx, sticker, STORY_CANVAS_WIDTH, STORY_CANVAS_HEIGHT);

      const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
      const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, "");

      // File — для navigator.share({ files }); Blob получаем из canvas
      // отдельным вызовом, чтобы не парсить data URL руками.
      const blob: Blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Canvas toBlob failed"))),
          "image/jpeg",
          JPEG_QUALITY,
        );
      });
      const file = new File([blob], "azv-story.jpg", { type: "image/jpeg" });

      return {
        dataUrl,
        base64,
        file,
        width: STORY_CANVAS_WIDTH,
        height: STORY_CANVAS_HEIGHT,
      };
    },
    [],
  );

  return { compose, canvasRef };
}
