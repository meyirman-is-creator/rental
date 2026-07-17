import type { StoryStats } from "../model/types";

// Мок ответа /rentals/{id}/story-stats — используется, пока бэк не готов
// (флаг NEXT_PUBLIC_STORY_STATS_MOCK=1 в .env.local). Данные привязаны к
// Алматы, чтобы визуально смотреть RouteWidget/CompassWidget на живом
// геоконтексте.

// Encoded polyline (precision 5) от Мега Алма-Ата до Аэропорта Алматы,
// 4 точки. Сгенерирован один раз симметричным encoder'ом (ниже) и
// захардкожен — сам encoder держать в проекте не нужно, бэк умеет сам.
//   [76.851, 43.204], [76.870, 43.220], [76.898, 43.240], [76.923, 43.256]
const MOCK_POLYLINE = "u_owFmr}bIkdAy}@ozAaqAqbAiuA";

export const MOCK_STORY_STATS: StoryStats = {
  route: {
    polyline: MOCK_POLYLINE,
    bbox: [76.845, 43.198, 76.93, 43.262],
    start: { name: "MEGA Alma-Ata", lon: 76.851, lat: 43.204 },
    end: { name: "Almaty Intl.", lon: 76.923, lat: 43.256 },
  },
  distanceKm: 12.4,
  durationMin: 27,
  avgSpeedKmh: 42,
  topSpeedKmh: 128,
  currentSpeedKmh: 0,
  currentPosition: { lon: 76.923, lat: 43.256, heading: 87 },
  weather: { tempC: 24, condition: "clear" },
  vehicle: {
    model: "BMW M3 Competition",
    engineDisplacement: "3.0L",
    horsePower: 510,
    zeroToHundredSec: 3.9,
  },
  _meta: {
    status: "ready",
    state: "final",
    fetched_at: new Date().toISOString(),
    last_refresh_at: new Date().toISOString(),
    window: null,
    source: "mock",
  },
};
