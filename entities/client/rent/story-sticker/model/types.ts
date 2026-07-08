// Контракт слоя entities для стори-стикера аренды. Держим типы отдельно,
// чтобы features/widgets не тянули api-модуль ради одного типа.

import type { Locale } from "@/i18n/config";

/** Канал шеринга, отчитываемый в аналитику. */
export type StoryChannel = "story";

/** Итоговый статус попытки шеринга, приходит либо от нативного моста,
 *  либо синтезируется на вебе (navigator.share / desktop-fallback). */
export type StoryShareStatus = "shared" | "dismissed" | "error";

/** Тип заливки фона стори — определяет, какие CSS/canvas-градиенты
 *  использует композит и превью. */
export type StoryBackgroundKind = "solid" | "gradient";

export interface StoryBackgroundPreset {
  /** Стабильный id для аналитики и хранения выбора. */
  id: string;
  /** Ключ i18n внутри namespace clientRentStorySticker.background. */
  labelKey: string;
  kind: StoryBackgroundKind;
  /** Для solid — hex-цвет; для gradient — CSS gradient string. */
  css: string;
  /** Canvas-friendly описание: solid хранит один цвет, gradient — стопы. */
  canvas:
    | { kind: "solid"; color: string }
    | { kind: "gradient"; stops: Array<{ offset: number; color: string }>; angle: number };
}

export interface FetchStorySticker {
  rentalId: string;
  locale: Locale;
  signal?: AbortSignal;
}
