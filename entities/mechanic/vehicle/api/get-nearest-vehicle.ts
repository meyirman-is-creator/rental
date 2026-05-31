import type {
  DirectionsProfile,
  NearestCandidate,
  NearestResult,
} from "../model/types";

export async function getNearestVehicle(
  from: [number, number],
  candidates: NearestCandidate[],
  profile: DirectionsProfile,
  signal?: AbortSignal,
): Promise<NearestResult> {
  const res = await fetch("/api/mechanic/vehicles/nearest-vehicle", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ from, candidates, profile }),
    signal,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error ?? "Failed to find nearest vehicle");
  }
  return data as NearestResult;
}
