import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";

interface GetVehiclesResponse {
  vehicles: Record<string, unknown>[];
}

export async function fetchAvailableVehicles(
  userLatitude?: number | null,
  userLongitude?: number | null,
): Promise<Record<string, unknown>[]> {
  const origin = getRestApiOrigin();
  const params = new URLSearchParams();
  if (userLatitude != null) params.set("user_latitude", String(userLatitude));
  if (userLongitude != null)
    params.set("user_longitude", String(userLongitude));

  const qs = params.toString();
  const data = await authGetJson<GetVehiclesResponse>(
    `${origin}/vehicles/get_vehicles${qs ? `?${qs}` : ""}`,
  );
  return data.vehicles ?? [];
}
