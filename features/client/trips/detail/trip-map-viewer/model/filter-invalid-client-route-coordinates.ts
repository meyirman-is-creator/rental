import type { ClientTripRouteCoordinate } from "@/entities/client/trip/detail";

const EPS = 1e-9;

/**
 * Точки (0, 0) от GPS часто приходят как «пустые» и ломают fitBounds и линию маршрута.
 * Дублируем фильтрацию с бэкенда `/my-trips/.../route` на случай кэша или старых ответов.
 */
export function filterInvalidClientRouteCoordinates(
  coords: ClientTripRouteCoordinate[] | null | undefined,
): ClientTripRouteCoordinate[] {
  if (!coords?.length) return [];
  return coords.filter((c) => {
    const { lat, lon } = c;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
    return !(Math.abs(lat) < EPS && Math.abs(lon) < EPS);
  });
}
