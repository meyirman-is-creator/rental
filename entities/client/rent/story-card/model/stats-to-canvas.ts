import type { CompassSettings, StoryStats } from "./types";

// Маппер бэковой схемы в форму, которую понимают виджеты на канве.
// Держим отдельно от типов, чтобы если бэк переименует поля — правка
// шла ровно в этом месте.
//
// Если поле у бэка null — соответствующий кусок в canvas-data остаётся
// undefined, и виджет вообще не рендерится (см. StoryCanvas.renderWidget).

export interface StoryCanvasWidgetData {
  compass?: { dataUrl: string; heading: number; settings?: CompassSettings };
  route?: {
    polyline: string;
    bbox: [number, number, number, number];
    startName: string;
    endName: string;
  };
  distance?: { valueKm: number };
  duration?: { valueMin: number };
  avgSpeed?: { valueKmh: number };
  weather?: { tempC: number; condition: string };
  heroSpeed?: { currentKmh: number; topKmh: number };
  specsRow?: {
    model: string;
    engine: string;
    horsePower: number;
    zeroToHundredSec: number;
  };
}

export function statsToCanvasData(
  stats: StoryStats | null,
): StoryCanvasWidgetData {
  if (!stats) return {};
  const data: StoryCanvasWidgetData = {};

  if (stats.route) {
    data.route = {
      polyline: stats.route.polyline,
      bbox: stats.route.bbox,
      startName: stats.route.start.name,
      endName: stats.route.end.name,
    };
  }
  if (stats.distanceKm != null) data.distance = { valueKm: stats.distanceKm };
  if (stats.durationMin != null) data.duration = { valueMin: stats.durationMin };
  if (stats.avgSpeedKmh != null) data.avgSpeed = { valueKmh: stats.avgSpeedKmh };
  if (stats.weather) {
    data.weather = { tempC: stats.weather.tempC, condition: stats.weather.condition };
  }
  // heroSpeed показываем даже когда currentSpeed = 0 (после аренды часто 0);
  // главное — есть topSpeed (иначе бейдж пустой и виджет теряет смысл).
  if (stats.topSpeedKmh != null) {
    data.heroSpeed = {
      currentKmh: stats.currentSpeedKmh ?? 0,
      topKmh: stats.topSpeedKmh,
    };
  }
  if (stats.vehicle) {
    data.specsRow = {
      model: stats.vehicle.model,
      engine: stats.vehicle.engineDisplacement,
      horsePower: stats.vehicle.horsePower,
      zeroToHundredSec: stats.vehicle.zeroToHundredSec,
    };
  }
  return data;
}
