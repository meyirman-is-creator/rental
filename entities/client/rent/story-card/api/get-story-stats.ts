import { getRestApiOrigin } from "@/shared/network";
import { authFetch } from "@/entities/auth/session";
import type { Locale } from "@/i18n/config";
import type { StoryStats } from "../model/types";
import { MOCK_STORY_STATS } from "./mock-story-stats";

// GET /api/v2/rentals/{rentalId}/story-stats?locale=ru&refresh=false
//
// Возвращает StoryStats + служебное `_meta` (см. StoryStatsMeta): статус
// сборки, свежесть snapshot'а, job_id. Хук `useStoryStats` пользует эти
// поля для polling'а и тихого refresh partial-снимков.
//
// Пока бэк не готов, dev-режим переключается на мок флагом
// NEXT_PUBLIC_STORY_STATS_MOCK=1 в .env.local. В проде флаг снят —
// уходим на настоящий эндпоинт.

const USE_MOCK = process.env.NEXT_PUBLIC_STORY_STATS_MOCK === "1";

export interface FetchStoryStatsArgs {
  rentalId: string;
  locale: Locale;
  /** true — принудительно пересобрать partial-snapshot, минуя throttle.
   *  Используется кнопкой "Обновить" и авто-обновлением при stale. */
  refresh?: boolean;
  signal?: AbortSignal;
}

async function fetchLive({
  rentalId,
  locale,
  refresh,
  signal,
}: FetchStoryStatsArgs): Promise<StoryStats> {
  const url = new URL(
    `${getRestApiOrigin()}/api/v2/rentals/${encodeURIComponent(rentalId)}/story-stats`,
  );
  url.searchParams.set("locale", locale);
  if (refresh) url.searchParams.set("refresh", "true");
  const res = await authFetch(url.toString(), { method: "GET", signal });
  // Backend всегда отдаёт 200 (кроме 401/403/404 auth-ошибок): полный
  // StoryStats — если snapshot ready, либо пустые поля + `_meta.status`
  // (см. app/api_v2/story_stats/router.py). Парсим как есть.
  return res.json() as Promise<StoryStats>;
}

export async function getStoryStats(
  args: FetchStoryStatsArgs,
): Promise<StoryStats> {
  if (USE_MOCK) {
    // Небольшой искусственный delay — эмулируем сеть, чтобы UI-каркас
    // (spinner / disabled CTA) не разъезжался с реальным поведением.
    await new Promise((r) => setTimeout(r, 120));
    return MOCK_STORY_STATS;
  }
  return fetchLive(args);
}
