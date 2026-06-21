import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  InspectionRoute,
  RouteCoordinate,
  RouteDay,
  RouteSummary,
} from "../model/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

// GET /api/v2/mechanic-inspections/{id}/route
// Маппит snake_case → camelCase и защищается от мягких типов.
export async function getInspectionRoute(
  rentalId: string,
): Promise<InspectionRoute> {
  const url = `${getRestApiOrigin()}/api/v2/mechanic-inspections/${encodeURIComponent(
    rentalId,
  )}/route`;
  const raw = await authGetJson<Record<string, any>>(url);

  const summary: RouteSummary = mapSummary(raw?.summary);
  const days: RouteDay[] = Array.isArray(raw?.days)
    ? raw.days.map(mapDay).filter((d: RouteDay) => d.date.length > 0)
    : [];

  return {
    inspectionId: String(raw?.inspection_id ?? rentalId),
    available: Boolean(raw?.available),
    summary,
    days,
  };
}

function mapSummary(raw: any): RouteSummary {
  return {
    totalPoints: num(raw?.total_points) ?? 0,
    daysCount: num(raw?.days_count) ?? 0,
    durationOver24h: Boolean(raw?.duration_over_24h),
    startLatitude: num(raw?.start_latitude),
    startLongitude: num(raw?.start_longitude),
    endLatitude: num(raw?.end_latitude),
    endLongitude: num(raw?.end_longitude),
    fuelStart: str(raw?.fuel_start),
    fuelEnd: str(raw?.fuel_end),
  };
}

function mapDay(raw: any): RouteDay {
  const coords: RouteCoordinate[] = Array.isArray(raw?.coordinates)
    ? raw.coordinates.map(mapCoord)
    : [];
  return {
    date: String(raw?.date ?? ""),
    dayIndex: num(raw?.day_index) ?? 0,
    coordinates: coords,
    pointsCount: num(raw?.points_count) ?? coords.length,
  };
}

function mapCoord(raw: any): RouteCoordinate {
  return {
    lat: num(raw?.lat) ?? 0,
    lon: num(raw?.lon) ?? 0,
    timestamp: num(raw?.timestamp) ?? 0,
    altitude: num(raw?.altitude) ?? 0,
  };
}

function num(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

function str(v: unknown): string | null {
  return typeof v === "string" && v.length > 0 ? v : null;
}
