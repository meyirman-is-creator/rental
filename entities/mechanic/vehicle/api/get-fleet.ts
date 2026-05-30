import { authFetch } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { FleetSnapshot } from "../model/types";
import { mapFleetSnapshot } from "./adapters";

export async function fetchMechanicFleet(
  signal?: AbortSignal,
): Promise<FleetSnapshot> {
  const origin = getRestApiOrigin();
  const res = await authFetch(`${origin}/mechanic/fleet`, {
    method: "GET",
    signal,
  });
  const data = (await res.json()) as Record<string, unknown>;
  return mapFleetSnapshot(data);
}
