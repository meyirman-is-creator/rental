import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { MechanicInspectionsListResponse } from "../model/types";

export async function fetchMechanicInspectionsList(
  month?: number,
  year?: number,
): Promise<MechanicInspectionsListResponse> {
  const params = new URLSearchParams();
  if (month != null) params.set("month", String(month));
  if (year != null) params.set("year", String(year));
  const qs = params.toString();
  const url = `${getRestApiOrigin()}/api/v2/mechanic-inspections${qs ? `?${qs}` : ""}`;
  return authGetJson<MechanicInspectionsListResponse>(url);
}
