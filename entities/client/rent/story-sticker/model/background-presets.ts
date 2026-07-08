import type { StoryBackgroundPreset } from "./types";

// 6 пресетов v1: 3 солида (оранжевый AZV / чёрный / белый) + 3 брендовых
// градиента. Свободный color picker сознательно не даём — превью тогда
// требует контроля контраста с бэковым стикером.

const AZV_ORANGE = "#F17C17";
const AZV_ORANGE_DARK = "#B95900";
const AZV_BLACK = "#0F0F10";
const AZV_WHITE = "#FFFFFF";
const BRAND_PURPLE = "#6E3AD6";
const BRAND_BLUE = "#1F8AE8";
const BRAND_PINK = "#F35B8A";
const BRAND_CORAL = "#FF7A59";
const BRAND_INDIGO = "#1B1F4A";
const BRAND_TEAL = "#00C2A8";

export const STORY_BACKGROUND_PRESETS: StoryBackgroundPreset[] = [
  {
    id: "azv-orange",
    labelKey: "background.azvOrange",
    kind: "solid",
    css: AZV_ORANGE,
    canvas: { kind: "solid", color: AZV_ORANGE },
  },
  {
    id: "black",
    labelKey: "background.black",
    kind: "solid",
    css: AZV_BLACK,
    canvas: { kind: "solid", color: AZV_BLACK },
  },
  {
    id: "white",
    labelKey: "background.white",
    kind: "solid",
    css: AZV_WHITE,
    canvas: { kind: "solid", color: AZV_WHITE },
  },
  {
    id: "sunset",
    labelKey: "background.sunset",
    kind: "gradient",
    css: `linear-gradient(160deg, ${AZV_ORANGE} 0%, ${BRAND_PINK} 55%, ${BRAND_PURPLE} 100%)`,
    canvas: {
      kind: "gradient",
      angle: 160,
      stops: [
        { offset: 0, color: AZV_ORANGE },
        { offset: 0.55, color: BRAND_PINK },
        { offset: 1, color: BRAND_PURPLE },
      ],
    },
  },
  {
    id: "night",
    labelKey: "background.night",
    kind: "gradient",
    css: `linear-gradient(180deg, ${BRAND_INDIGO} 0%, ${AZV_BLACK} 100%)`,
    canvas: {
      kind: "gradient",
      angle: 180,
      stops: [
        { offset: 0, color: BRAND_INDIGO },
        { offset: 1, color: AZV_BLACK },
      ],
    },
  },
  {
    id: "aurora",
    labelKey: "background.aurora",
    kind: "gradient",
    css: `linear-gradient(200deg, ${BRAND_TEAL} 0%, ${BRAND_BLUE} 50%, ${AZV_ORANGE_DARK} 100%)`,
    canvas: {
      kind: "gradient",
      angle: 200,
      stops: [
        { offset: 0, color: BRAND_TEAL },
        { offset: 0.5, color: BRAND_BLUE },
        { offset: 1, color: AZV_ORANGE_DARK },
      ],
    },
  },
];

export const DEFAULT_BACKGROUND_PRESET_ID = STORY_BACKGROUND_PRESETS[0].id;

export function getPresetById(id: string): StoryBackgroundPreset | undefined {
  return STORY_BACKGROUND_PRESETS.find((p) => p.id === id);
}

// Экспорт «сырых» токенов — если понадобятся accent-цвета для рамок/QR.
export const STORY_BRAND_TOKENS = {
  orange: AZV_ORANGE,
  orangeDark: AZV_ORANGE_DARK,
  black: AZV_BLACK,
  white: AZV_WHITE,
  coral: BRAND_CORAL,
} as const;

// Плоские размеры стори — жёстко зашитые под инста/ватсап-статус.
// 1080x1920 = стандарт stories/reels; canvas меньше — обрезка потом,
// больше — лишний вес base64 (важно для RN-моста).
export const STORY_CANVAS_WIDTH = 1080;
export const STORY_CANVAS_HEIGHT = 1920;
