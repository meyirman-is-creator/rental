import { authGetJson } from "@/entities/auth/session";
import type { InspectionState } from "../model/types";
import { v2Url } from "./_url";

// GET /api/v2/mechanic-inspections/{rental_id}/state
export function getInspectionState(
  rentalId: string,
): Promise<InspectionState> {
  return authGetJson<InspectionState>(v2Url(`/${rentalId}/state`));
}
