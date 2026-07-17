import type { WidgetPlacement, WidgetKind } from "./types";

// Дефолтная раскладка виджетов при первом открытии редактора. Пустая
// канва — плохой UX (промпт п.4 этапа "Редактор"), поэтому карточка
// сразу должна выглядеть как на референсе.
//
// Логотип теперь такой же виджет — лежит первым (левый верхний угол).
// В chip-bar он не показывается, но его позицию можно менять пальцем.
//
// Порядок в массиве влияет только на z-order (последние поверх первых),
// потому что мы стакаем через position:absolute.
export const DEFAULT_WIDGET_PLACEMENTS: WidgetPlacement[] = [
  { id: "logo",      kind: "logo",      xPct: 22, yPct: 9, variant: "none" },
  { id: "compass",   kind: "compass",   xPct: 82, yPct: 14, variant: "dark" },
  { id: "route",     kind: "route",     xPct: 50, yPct: 32 },
  { id: "heroSpeed", kind: "heroSpeed", xPct: 50, yPct: 52 },
  { id: "distance",  kind: "distance",  xPct: 27, yPct: 68 },
  { id: "duration",  kind: "duration",  xPct: 73, yPct: 68 },
  { id: "avgSpeed",  kind: "avgSpeed",  xPct: 27, yPct: 75 },
  { id: "weather",   kind: "weather",   xPct: 73, yPct: 75 },
  { id: "specsRow",  kind: "specsRow",  xPct: 50, yPct: 88 },
];

/** Стабильный порядок kinds для UI чипов — совпадает с порядком пресета. */
export const WIDGET_KINDS_ORDER: WidgetKind[] = DEFAULT_WIDGET_PLACEMENTS.map(
  (w) => w.kind,
);
