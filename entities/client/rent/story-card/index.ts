export {
  STORY_CANVAS_WIDTH,
  STORY_CANVAS_HEIGHT,
  STORY_CANVAS_ASPECT,
  pctToPx,
  pxToPct,
} from "./model/canvas";

export type {
  WidgetKind,
  WidgetPlacement,
  StoryPhoto,
  StoryStats,
  StoryStatsMeta,
  StoryStatsRoute,
  StoryStatsWeather,
  StoryStatsVehicle,
  StoryStatsPosition,
  WeatherCondition,
  CompassStyleId,
  CompassArrowShape,
  CompassSettings,
  RouteSettings,
} from "./model/types";

export {
  COMPASS_STYLE_IDS,
  COMPASS_ARROW_SHAPES,
  COMPASS_COLOR_PRESETS,
  ROUTE_COLOR_PRESETS,
} from "./model/types";

export {
  DEFAULT_WIDGET_PLACEMENTS,
  WIDGET_KINDS_ORDER,
} from "./model/default-preset";

export { decodePolyline } from "./model/polyline";

export { statsToCanvasData } from "./model/stats-to-canvas";
export type { StoryCanvasWidgetData } from "./model/stats-to-canvas";

export { getStoryStats } from "./api/get-story-stats";
export type { FetchStoryStatsArgs } from "./api/get-story-stats";

export { MOCK_STORY_STATS } from "./api/mock-story-stats";
