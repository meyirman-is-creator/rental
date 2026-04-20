import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { ClientTripsMonthsResponse } from "../model/types";

export async function fetchClientTripsMonths(): Promise<ClientTripsMonthsResponse> {
  const url = `${getRestApiOrigin()}/api/v2/my-trips/months`;
  return authGetJson<ClientTripsMonthsResponse>(url);
}
