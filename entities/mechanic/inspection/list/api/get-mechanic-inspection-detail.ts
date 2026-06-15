import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { MechanicInspectionDetail } from "../model/detail-types";

export async function fetchMechanicInspectionDetail(
  inspectionId: string,
): Promise<MechanicInspectionDetail> {
  const url = `${getRestApiOrigin()}/api/v2/mechanic-inspections/${encodeURIComponent(inspectionId)}`;
  return authGetJson<MechanicInspectionDetail>(url);
}
