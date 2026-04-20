import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { ClientTripsListResponse } from "../model/types";

export async function fetchClientTripsList(
  month?: number,
  year?: number,
): Promise<ClientTripsListResponse> {
  const params = new URLSearchParams();
  if (month != null) params.set("month", String(month));
  if (year != null) params.set("year", String(year));
  const qs = params.toString();
  const url = `${getRestApiOrigin()}/api/v2/my-trips${qs ? `?${qs}` : ""}`;
  return authGetJson<ClientTripsListResponse>(url);
}
