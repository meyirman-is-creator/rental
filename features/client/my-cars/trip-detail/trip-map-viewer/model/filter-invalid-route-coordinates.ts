import type { TripRouteCoordinate } from "@/entities/client/my-car/trip-detail";

const EPS = 1e-9;

/**
 * Точки (0, 0) от GPS часто приходят как «пустые» и ломают fitBounds и линию маршрута.
 * Дублируем фильтрацию с бэкенда `/trips/.../route` на случай кэша или старых ответов.
 */
export function filterInvalidRouteCoordinates(
  coords: TripRouteCoordinate[] | null | undefined,
): TripRouteCoordinate[] {
  if (!coords?.length) return [];
  return coords.filter((c) => {
    const { lat, lon } = c;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
    return !(Math.abs(lat) < EPS && Math.abs(lon) < EPS);
  });
}
