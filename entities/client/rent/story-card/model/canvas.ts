// Натуральные размеры карточки Stories — 1080×1920 (9:16). Один источник
// правды для превью и офскрин-рендера: превью просто масштабируется через
// CSS transform, чтобы визуально совпасть с итоговой картинкой пиксель в
// пиксель. Внутри канвы все размеры — px от этих значений, никаких
// rem/vw/%-от-viewport (иначе на разных экранах превью разойдётся с
// финальным PNG).

export const STORY_CANVAS_WIDTH = 1080;
export const STORY_CANVAS_HEIGHT = 1920;
export const STORY_CANVAS_ASPECT = STORY_CANVAS_WIDTH / STORY_CANVAS_HEIGHT; // 0.5625

// Позиции виджетов на канве храним в процентах — тогда одно и то же
// значение корректно ложится и в превью (масштабируемое), и в 1080×1920
// офскрин-контейнере.
export function pctToPx(pct: number, dimensionPx: number): number {
  return (pct / 100) * dimensionPx;
}

export function pxToPct(px: number, dimensionPx: number): number {
  return (px / dimensionPx) * 100;
}
