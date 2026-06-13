import { getRestApiOrigin } from "@/shared/network";
import { authFetch } from "@/entities/auth/session";
import type { DirectionsProfile, DirectionsResult } from "../model/types";

interface DirectionsRawV2 {
  geometry: GeoJSON.LineString;
  distance_km: number;
  duration_min: number;
}

/**
 * Маршрут A→B через бэкенд-прокси Mapbox Directions.
 *
 * До переезда фронт ходил напрямую в `/api/mechanic/vehicles/directions`
 * (Next.js BFF) с токеном из `NEXT_PUBLIC_*`, который оказывался в bundle.
 * Теперь — `api/v2/mechanic/vehicles/directions` с Bearer-токеном; ключ
 * Mapbox живёт только на бэке.
 */
export async function getDirections(
  from: [number, number],
  to: [number, number],
  profile: DirectionsProfile,
  signal?: AbortSignal,
): Promise<DirectionsResult> {
  const params = new URLSearchParams({
    from: `${from[0]},${from[1]}`,
    to: `${to[0]},${to[1]}`,
    profile,
  });
  const res = await authFetch(
    `${getRestApiOrigin()}/api/v2/mechanic/vehicles/directions?${params}`,
    { method: "GET", signal },
  );
  const data = (await res.json()) as DirectionsRawV2;
  return {
    geometry: data.geometry,
    distanceKm: data.distance_km,
    durationMin: data.duration_min,
  };
}
