// Типы новой story-card фичи. Держим отдельно от старого story-sticker,
// чтобы не смешивать: у старого фон = солид/градиент, здесь фон = фото
// юзера, а поверх — набор оверлей-виджетов.

/** Все известные виды виджетов. Логотип (kind:"logo") тоже — теперь
 *  это обычный draggable виджет, а не фикс-элемент. В chip-bar он не
 *  показывается (см. OTHER_KINDS в widget-chip-bar). */
export type WidgetKind =
  | "logo"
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

/** Пресетные цвета для полилайна маршрута и пинов. */
export const ROUTE_COLOR_PRESETS = [
  "#F17C17", // AZV orange (default для path)
  "#FFFFFF",
  "#3DDC84", // зелёный (default для end pin)
  "#EF4444",
  "#0A0A0A",
] as const;

export interface RouteSettings {
  /** Стиль карты Mapbox: "dark" | "light" | "streets" | "satellite". */
  mapStyleId?: CompassStyleId;
  /** Hex цвет полилайна. */
  pathColor?: string;
  /** Hex цвет пина старта. */
  startPinColor?: string;
  /** Hex цвет пина финиша. */
  endPinColor?: string;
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
  /** Настройки визуала route-виджета (для kind:"route"). */
  routeSettings?: RouteSettings;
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

/** Служебное поле — состояние сборки данных на сервере, свежесть кеша
 *  и информация для polling'а. Формируется в backend роутере
 *  (см. app/api_v2/story_stats/router.py — `_build_response._meta`). */
export interface StoryStatsMeta {
  /** Общее состояние сборки:
   *  * "ready"          — данные пришли, StoryStats заполнен;
   *  * "polling" / "pending" — job в GLONASSSoft ещё идёт, поля пустые;
   *  * "not_available"  — аренда не в подходящем статусе (нет start_time);
   *  * "error" / "timeout"  — окончательный провал сборки. */
  status:
    | "ready"
    | "polling"
    | "pending"
    | "not_available"
    | "error"
    | "timeout";
  /** Свежесть snapshot'а. Только для status="ready". */
  state?: "partial" | "final" | null;
  /** ISO — когда последний раз положили snapshot в БД. */
  fetched_at?: string | null;
  /** ISO — когда последний раз обновляли (для throttle партиалов). */
  last_refresh_at?: string | null;
  /** Окно данных [from, to] в ISO. */
  window?: { from: string | null; to: string | null } | null;
  /** Источник телеметрии — сейчас всегда "glonasssoft". */
  source?: string | null;
  /** Прогресс sleep-loop'а в процентах (для polling / pending). */
  progress_pct?: number;
  /** Job cars_v2 — используем для докрутки на следующем запросе. */
  job_id?: string | null;
  /** Причина, если status="not_available" или "error". */
  message?: string | null;
  error?: {
    code?: string | null;
    message?: string | null;
  } | null;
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
  /** Serverside meta: свежесть, состояние job'а, ошибки. */
  _meta?: StoryStatsMeta;
}
