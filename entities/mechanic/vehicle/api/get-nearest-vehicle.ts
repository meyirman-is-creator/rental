import { getRestApiOrigin } from "@/shared/network";
import { authFetch } from "@/entities/auth/session";
import type {
  DirectionsProfile,
  NearestCandidate,
  NearestResult,
} from "../model/types";

interface RankedVehicleRaw {
  id: string;
  coord: [number, number];
  duration_min: number;
  distance_km: number;
}

interface NearestVehicleRawV2 {
  ranked: RankedVehicleRaw[];
}

/**
 * Ранжированный список ближайших машин через бэкенд-прокси Mapbox Matrix.
 *
 * Совместимо с прежним `NearestResult` (camelCase), но запрос идёт в
 * `api/v2/mechanic/vehicles/nearest-vehicle` с Bearer-токеном.
 */
export async function getNearestVehicle(
  from: [number, number],
  candidates: NearestCandidate[],
  profile: DirectionsProfile,
  signal?: AbortSignal,
): Promise<NearestResult> {
  const res = await authFetch(
    `${getRestApiOrigin()}/api/v2/mechanic/vehicles/nearest-vehicle`,
    {
      method: "POST",
      body: JSON.stringify({ from, candidates, profile }),
      signal,
    },
  );
  const data = (await res.json()) as NearestVehicleRawV2;
  return {
    ranked: data.ranked.map((r) => ({
      id: r.id,
      coord: r.coord,
      durationMin: r.duration_min,
      distanceKm: r.distance_km,
    })),
  };
}
