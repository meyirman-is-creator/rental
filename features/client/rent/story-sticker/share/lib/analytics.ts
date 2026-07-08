// Аналитика шеринга стори — единый паттерн через posthog.capture,
// как и остальной трекинг в проекте (см. posthog-pageview.tsx). Отдельная
// обёртка нужна, чтобы название события / поля не разъехались по фичам.

import posthog from "posthog-js";
import type {
  StoryChannel,
  StoryShareStatus,
} from "@/entities/client/rent/story-sticker";

export const SHARE_STORY_EVENT = "share_story" as const;

export interface TrackShareStoryProps {
  channel: StoryChannel;
  status: StoryShareStatus;
  rental_id: string;
  background_preset_id: string;
  /** Куда сработал шеринг: RN-мост, navigator.share, десктоп-фолбэк. */
  surface: "native_webview" | "web_share" | "desktop_fallback";
}

export function trackShareStory(props: TrackShareStoryProps): void {
  try {
    posthog.capture(SHARE_STORY_EVENT, props);
  } catch {
    // posthog может не быть инициализирован в pre-prod / SSR — молча
    // проглатываем, аналитика не должна ронять UX-поток.
  }
}
