// Типы новой story-card фичи. Держим отдельно от старого story-sticker,
// чтобы не смешивать: у старого фон = солид/градиент, здесь фон = фото
// юзера, а поверх — набор оверлей-виджетов.

/** Все известные виды виджетов. Логотип в этот список НЕ входит: он
 *  всегда есть и не редактируется. */
export type WidgetKind =
  | "compass"
  | "route"
  | "distance"
  | "duration"
  | "avgSpeed"
  | "weather"
  | "heroSpeed"
  | "specsRow";

/** Стиль карты компаса. Ключ используется как для запроса mapbox-style,
 *  так и для i18n подписей в chip-bar. */
export type CompassStyleId = "dark" | "light" | "streets" | "satellite";

export const COMPASS_STYLE_IDS: readonly CompassStyleId[] = [
  "dark",
  "light",
  "streets",
  "satellite",
];

/** Форма «навигатора» — стрелки, указывающей направление взгляда. */
export type CompassArrowShape = "needle" | "triangle" | "dot";

export const COMPASS_ARROW_SHAPES: readonly CompassArrowShape[] = [
  "needle",
  "triangle",
  "dot",
];

/** Пресетные цвета для стрелки/кольца компаса — гексы захардкожены,
 *  чтобы UI показывал одинаковый набор в chip-bar / bottom-sheet. */
export const COMPASS_COLOR_PRESETS = [
  "#F17C17", // AZV orange (default)
  "#FFFFFF",
  "#EF4444",
  "#0A0A0A",
] as const;

export interface CompassSettings {
  arrowShape?: CompassArrowShape;
  /** Hex, e.g. "#F17C17". */
  arrowColor?: string;
  /** Hex, e.g. "rgba(255,255,255,0.2)" тоже допустимо. */
  ringColor?: string;
  /** px, дефолт 3. */
  ringWidth?: number;
  /** false → буквы N/E/S/W скрыты, остаются только карта и стрелка. */
  showLetters?: boolean;
}

/** Одна позиция виджета на канве. Координаты — проценты от размеров
 *  канвы (см. canvas.ts), чтобы превью и офскрин-рендер совпали.
 *  variant — свободная строка per-kind (для compass это CompassStyleId). */
export interface WidgetPlacement {
  id: string;
  kind: WidgetKind;
  /** X центра виджета в % от ширины канвы. */
  xPct: number;
  /** Y центра виджета в % от высоты канвы. */
  yPct: number;
  /** Опциональный вариант виджета. Для compass — стиль карты (CompassStyleId). */
  variant?: string;
  /** Множитель размера виджета (CSS transform: scale). 1.0 = дефолт.
   *  Изменяется pinch-zoom двумя пальцами (см. usePointerDrag). */
  scale?: number;
  /** Настройки визуала compass-виджета (для kind:"compass"). Другие
   *  виджеты игнорируют это поле. */
  compassSettings?: CompassSettings;
}

/** Выбранное юзером фото — objectURL (createObjectURL) с натуральными
 *  размерами. Натуральные размеры нужны, чтобы правильно вписать по
 *  cover в 9:16 без лишних CSS-трюков. */
export interface StoryPhoto {
  objectUrl: string;
  naturalWidth: number;
  naturalHeight: number;
}

// ─────────────────────── Ответ бэка /rentals/{id}/story-stats ───────────────
// ВНИМАНИЕ: реальная JSON-схема бэком ещё не согласована — поля ниже
// подобраны по описанию в промпте (route/distance/duration/avgSpeed/topSpeed/
// currentSpeed/currentPosition/weather/vehicle). Когда бэк приземлит
// эндпоинт, скорее всего понадобится подправить имена полей / snake_case /
// nullability. Всё в одном месте, точка правки — этот файл + stats-to-canvas.ts.

export interface StoryStatsRoute {
  /** Encoded polyline5 (Google). Декодит decodePolyline (model/polyline.ts). */
  polyline: string;
  /** [minLon, minLat, maxLon, maxLat] — считает бэк, чтобы фронт не пересчитывал. */
  bbox: [number, number, number, number];
  start: { name: string; lon: number; lat: number };
  end: { name: string; lon: number; lat: number };
}

export type WeatherCondition =
  | "clear"
  | "clouds"
  | "rain"
  | "snow"
  | "storm"
  | "fog"
  | (string & {});

export interface StoryStatsWeather {
  tempC: number;
  condition: WeatherCondition;
}

export interface StoryStatsVehicle {
  model: string;
  /** "3.0L", "2.0T" — как отдаст бэк; фронт не парсит. */
  engineDisplacement: string;
  horsePower: number;
  zeroToHundredSec: number;
}

export interface StoryStatsPosition {
  lon: number;
  lat: number;
  /** Опционально — если бэк насчитал курс из телеметрии. */
  heading?: number | null;
}

export interface StoryStats {
  route: StoryStatsRoute | null;
  distanceKm: number | null;
  durationMin: number | null;
  avgSpeedKmh: number | null;
  topSpeedKmh: number | null;
  currentSpeedKmh: number | null;
  currentPosition: StoryStatsPosition | null;
  weather: StoryStatsWeather | null;
  vehicle: StoryStatsVehicle | null;
}
