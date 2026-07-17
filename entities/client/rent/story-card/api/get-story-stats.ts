import { getRestApiOrigin } from "@/shared/network";
import { authFetch } from "@/entities/auth/session";
import type { Locale } from "@/i18n/config";
import type { StoryStats } from "../model/types";
import { MOCK_STORY_STATS } from "./mock-story-stats";

// GET /api/v2/rentals/{rentalId}/story-stats?locale=ru
//
// Пока бэк не готов, переключаемся на мок флагом NEXT_PUBLIC_STORY_STATS_MOCK=1
// в .env.local. Когда эндпоинт появится — уберём флаг из docker/prod env,
// код останется как есть.

const USE_MOCK = process.env.NEXT_PUBLIC_STORY_STATS_MOCK === "1";

export interface FetchStoryStatsArgs {
  rentalId: string;
  locale: Locale;
  signal?: AbortSignal;
}

async function fetchLive({
  rentalId,
  locale,
  signal,
}: FetchStoryStatsArgs): Promise<StoryStats> {
  const url = new URL(
    `${getRestApiOrigin()}/api/v2/rentals/${encodeURIComponent(rentalId)}/story-stats`,
  );
  url.searchParams.set("locale", locale);
  const res = await authFetch(url.toString(), { method: "GET", signal });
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
