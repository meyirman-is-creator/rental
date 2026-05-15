import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { MechanicInspectionsMonthsResponse } from "../model/types";

export async function fetchMechanicInspectionsMonths(): Promise<MechanicInspectionsMonthsResponse> {
  const url = `${getRestApiOrigin()}/api/v2/mechanic-inspections/months`;
  return authGetJson<MechanicInspectionsMonthsResponse>(url);
}
