export interface AppShowcaseChauffeurInfo {
  chauffeur_enabled: boolean;
  rental_driver_mode: "CLASSIC_ONLY" | "CHAUFFEUR_ONLY" | "BOTH" | string;
  rental_driver_mode_display: string;
  rental_driver_mode_hint: string;
  chauffeur_driver_package_amount_minor: number;
  chauffeur_bodyguard_unit_amount_minor: number;
  chauffeur_driver_hourly_amount_minor: number;
  chauffeur_owner_driver_12h_amount_minor: number;
  chauffeur_bodyguard_hourly_amount_minor: number;
  chauffeur_owner_bodyguard_12h_amount_minor: number;
  chauffeur_bodyguard_count_min: number;
  chauffeur_bodyguard_count_max: number;
  chauffeur_bodyguard_count_default: number;
  chauffeur_currency: string;
  chauffeur_detail_hint_text: string | null;
  chauffeur_manager_phone: string | null;
}

export interface AppShowcaseCarPublicItem {
  id: string;
  name: string;
  plate_number: string;
  price_per_minute: number;
  price_per_hour: number;
  price_per_day: number;
  open_fee: number;
  minutes_tariff_enabled?: boolean;
  hourly_tariff_enabled?: boolean;
  hourly_min_hours?: number;
  sort_order: number;
  collection: string;
  auto_class?: string | null;
  body_type?: string | null;
  color?: string | null;
  description?: string | null;
  is_new?: boolean;
  photos?: unknown[] | null;
  rating?: number | null;
  transmission_type?: string | null;
  year?: number | null;
  /**
   * Уровень топлива / заряд батареи (0–100). Для ДВС — остаток бака,
   * для электро — заряд. `null`, если телеметрии нет.
   */
  fuel_level?: number | null;
  status?: string | null;
  rental_deadline?: string | null;
  chauffeur?: AppShowcaseChauffeurInfo | null;
  show_on_client_map?: boolean | null;
  /**
   * Подписан ли ТЕКУЩИЙ пользователь на уведомление о доступности этой машины
   * (SCRUM-364). Без токена в запросе — всегда `false` (эндпоинт публичный),
   * с токеном — накладывается per-user поверх кэша.
   */
  is_subscribed?: boolean;
  /**
   * Звук выхлопа машины (SCRUM-365). Прямой публичный URL на аудио в том же
   * сторедже, что и фото. `null` — аудио не загружено; кнопку «послушать выхлоп»
   * скрывать.
   */
  audio_url?: string | null;
}

export interface AppShowcaseCarsPublicResponse {
  collection: string;
  cars: AppShowcaseCarPublicItem[];
}

export interface ShowcaseLiveFields {
  latitude: number | null;
  longitude: number | null;
  course: number | null;
  speed: number | null;
  status: string | null;
  rental_deadline: string | null;
  /** Живой уровень топлива / заряд батареи (0–100). null = телеметрии нет. */
  fuel_level: number | null;
  updatedAt: string | null;
  show_on_client_map: boolean | null;
}

export interface ShowcaseCarBase {
  id: string;
  name: string;
  plate_number: string;
  price_per_minute: number;
  price_per_hour: number;
  price_per_day: number;
  open_fee: number;
  minutes_tariff_enabled: boolean;
  hourly_tariff_enabled: boolean;
  hourly_min_hours: number;
  sort_order: number;
  collection: string;
  auto_class: string | null;
  body_type: string;
  color: string | null;
  description: string | null;
  is_new: boolean;
  photos: string[];
  rating: number | null;
  transmission_type: string | null;
  year: number | null;
  /** Уровень топлива / заряд (0–100). Базовое значение с REST; лайв — из WS. */
  fuel_level: number | null;
  status: string;
  rental_deadline: string | null;
  chauffeur: AppShowcaseChauffeurInfo;
  show_on_client_map: boolean;
  /** См. `AppShowcaseCarPublicItem.is_subscribed`. */
  is_subscribed: boolean;
  /** Звук выхлопа (SCRUM-365). `null` — аудио не загружено, кнопку скрыть. */
  audio_url: string | null;
}

export const EMPTY_CHAUFFEUR_INFO: AppShowcaseChauffeurInfo = {
  chauffeur_enabled: false,
  rental_driver_mode: "CLASSIC_ONLY",
  rental_driver_mode_display: "",
  rental_driver_mode_hint: "",
  chauffeur_driver_package_amount_minor: 0,
  chauffeur_bodyguard_unit_amount_minor: 0,
  chauffeur_driver_hourly_amount_minor: 0,
  chauffeur_owner_driver_12h_amount_minor: 0,
  chauffeur_bodyguard_hourly_amount_minor: 0,
  chauffeur_owner_bodyguard_12h_amount_minor: 0,
  chauffeur_bodyguard_count_min: 0,
  chauffeur_bodyguard_count_max: 0,
  chauffeur_bodyguard_count_default: 0,
  chauffeur_currency: "KZT",
  chauffeur_detail_hint_text: null,
  chauffeur_manager_phone: null,
};
