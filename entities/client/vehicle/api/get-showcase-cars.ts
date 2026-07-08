import { getRestApiOrigin, publicGetJson } from "@/shared/network";
import { getAccessToken } from "@/entities/auth/session";
import {
  EMPTY_CHAUFFEUR_INFO,
  type AppShowcaseCarPublicItem,
  type AppShowcaseCarsPublicResponse,
  type AppShowcaseChauffeurInfo,
  type ShowcaseCarBase,
} from "../model/showcase-types";

/**
 * Витрина публичная и кэшируется на бэке, поэтому базово ходим без Bearer'а —
 * ответ приходит из общего кэша Redis. Но токен, если он есть, всё-таки шлём:
 * без него бэк отдаст `is_subscribed=false` для всех машин (публичный ответ),
 * с ним — накладывает реальные подписки текущего пользователя поверх кэша.
 * Токен опциональный — на выходе никакого 401 (см. `get_optional_current_user`).
 */
export async function fetchShowcaseCars(
  collection = "default",
  signal?: AbortSignal,
): Promise<AppShowcaseCarPublicItem[]> {
  const origin = getRestApiOrigin();
  const url = `${origin}/api/v2/app-showcase/cars?collection=${encodeURIComponent(collection)}`;
  const token = getAccessToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
  const data = await publicGetJson<AppShowcaseCarsPublicResponse>(url, {
    signal,
    headers,
  });
  return data.cars ?? [];
}

function parsePhotos(photos: unknown): string[] {
  if (Array.isArray(photos)) {
    return photos.filter((p): p is string => typeof p === "string");
  }
  if (typeof photos === "string") {
    try {
      const parsed = JSON.parse(photos);
      return Array.isArray(parsed)
        ? parsed.filter((p): p is string => typeof p === "string")
        : [];
    } catch {
      return [];
    }
  }
  return [];
}

function normalizeChauffeur(
  raw: AppShowcaseChauffeurInfo | null | undefined,
): AppShowcaseChauffeurInfo {
  if (!raw) return EMPTY_CHAUFFEUR_INFO;
  return {
    chauffeur_enabled: Boolean(raw.chauffeur_enabled),
    rental_driver_mode: raw.rental_driver_mode ?? "CLASSIC_ONLY",
    rental_driver_mode_display: raw.rental_driver_mode_display ?? "",
    rental_driver_mode_hint: raw.rental_driver_mode_hint ?? "",
    chauffeur_driver_package_amount_minor:
      raw.chauffeur_driver_package_amount_minor ?? 0,
    chauffeur_bodyguard_unit_amount_minor:
      raw.chauffeur_bodyguard_unit_amount_minor ?? 0,
    chauffeur_driver_hourly_amount_minor:
      raw.chauffeur_driver_hourly_amount_minor ?? 0,
    chauffeur_owner_driver_12h_amount_minor:
      raw.chauffeur_owner_driver_12h_amount_minor ?? 0,
    chauffeur_bodyguard_hourly_amount_minor:
      raw.chauffeur_bodyguard_hourly_amount_minor ?? 0,
    chauffeur_owner_bodyguard_12h_amount_minor:
      raw.chauffeur_owner_bodyguard_12h_amount_minor ?? 0,
    chauffeur_bodyguard_count_min: raw.chauffeur_bodyguard_count_min ?? 0,
    chauffeur_bodyguard_count_max: raw.chauffeur_bodyguard_count_max ?? 0,
    chauffeur_bodyguard_count_default:
      raw.chauffeur_bodyguard_count_default ?? 0,
    chauffeur_currency: raw.chauffeur_currency ?? "KZT",
    chauffeur_detail_hint_text: raw.chauffeur_detail_hint_text ?? null,
    chauffeur_manager_phone: raw.chauffeur_manager_phone ?? null,
  };
}

export function mapShowcaseItemToBase(
  item: AppShowcaseCarPublicItem,
): ShowcaseCarBase {
  return {
    id: item.id,
    name: item.name,
    plate_number: item.plate_number,
    price_per_minute: item.price_per_minute,
    price_per_hour: item.price_per_hour,
    price_per_day: item.price_per_day,
    open_fee: item.open_fee,
    minutes_tariff_enabled: item.minutes_tariff_enabled ?? true,
    hourly_tariff_enabled: item.hourly_tariff_enabled ?? true,
    hourly_min_hours: item.hourly_min_hours ?? 1,
    sort_order: item.sort_order,
    collection: item.collection,
    auto_class: item.auto_class ?? null,
    body_type: item.body_type ?? "",
    color: item.color ?? null,
    description: item.description ?? null,
    is_new: item.is_new ?? false,
    photos: parsePhotos(item.photos),
    rating: item.rating ?? null,
    transmission_type: item.transmission_type ?? null,
    year: item.year ?? null,
    fuel_level:
      typeof item.fuel_level === "number" && Number.isFinite(item.fuel_level)
        ? item.fuel_level
        : null,
    status: (item.status ?? "FREE").toString(),
    rental_deadline: item.rental_deadline ?? null,
    chauffeur: normalizeChauffeur(item.chauffeur),
    show_on_client_map: item.show_on_client_map ?? true,
    is_subscribed: item.is_subscribed ?? false,
    audio_url: item.audio_url ?? null,
  };
}
