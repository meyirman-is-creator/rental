export type DirectionsProfile =
  | "driving-traffic"
  | "driving"
  | "walking"
  | "cycling";

export interface MechanicDirectionsResult {
  geometry: GeoJSON.LineString;
  distanceKm: number;
  durationMin: number;
}

export async function fetchMechanicDirections(
  from: [number, number],
  to: [number, number],
  profile: DirectionsProfile,
  signal?: AbortSignal,
): Promise<MechanicDirectionsResult> {
  const params = new URLSearchParams({
    from: `${from[0]},${from[1]}`,
    to: `${to[0]},${to[1]}`,
    profile,
  });
  const res = await fetch(`/api/mechanic/vehicles/directions?${params}`, {
    signal,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error ?? "Failed to fetch directions");
  }
  return data as MechanicDirectionsResult;
}
