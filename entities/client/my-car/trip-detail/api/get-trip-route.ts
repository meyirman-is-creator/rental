import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { TripRoute } from "../model/types";

export async function fetchTripRoute(
  carId: string,
  tripId: string,
): Promise<TripRoute> {
  const url = `${getRestApiOrigin()}/api/v2/my-cars/${encodeURIComponent(carId)}/trips/${encodeURIComponent(tripId)}/route`;
  return authGetJson<TripRoute>(url);
}
