// Контракт с бэком POST /api/v2/app-feedback.
// Раздельно от rental_reviews (per-trip); эта сущность про приложение
// в целом.

export type AppFeedbackPlatform = "ios" | "android" | "web";
export type AppFeedbackLocale = "ru" | "kz" | "en" | "zh";

export interface AppFeedbackCreatePayload {
  rating: number;
  comment?: string;
  /** SID аренды, если фидбек прилетел с complete-step. */
  rental_id?: string;
  app_version?: string;
  platform?: AppFeedbackPlatform;
  device_model?: string;
  os_version?: string;
  locale?: AppFeedbackLocale;
}

export interface AppFeedbackResponse {
  id: string;
  created_at: string;
}
