import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { TripDetail } from "../model/types";

export async function fetchTripDetail(
  carId: string,
  tripId: string,
): Promise<TripDetail> {
  const url = `${getRestApiOrigin()}/api/v2/my-cars/${encodeURIComponent(carId)}/trips/${encodeURIComponent(tripId)}`;
  return authGetJson<TripDetail>(url);
}
