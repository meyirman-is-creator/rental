import type { DirectionsProfile, DirectionsResult } from "../model/types";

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
  const res = await fetch(`/api/mechanic/vehicles/directions?${params}`, {
    signal,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error ?? "Failed to fetch directions");
  }
  return data as DirectionsResult;
}
