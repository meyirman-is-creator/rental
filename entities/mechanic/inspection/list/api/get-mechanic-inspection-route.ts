import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { MechanicInspectionRoute } from "../model/detail-types";

export async function fetchMechanicInspectionRoute(
  inspectionId: string,
): Promise<MechanicInspectionRoute> {
  const url = `${getRestApiOrigin()}/api/v2/mechanic-inspections/${encodeURIComponent(inspectionId)}/route`;
  return authGetJson<MechanicInspectionRoute>(url);
}
