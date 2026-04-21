import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { ClientTripRoute } from "../model/types";

export async function fetchClientTripRoute(
  tripId: string,
): Promise<ClientTripRoute> {
  const url = `${getRestApiOrigin()}/api/v2/my-trips/${encodeURIComponent(tripId)}/route`;
  return authGetJson<ClientTripRoute>(url);
}
