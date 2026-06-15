import { authPostJson } from "@/entities/auth/session";
import type { InspectionState } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/mechanic-inspections/{rental_id}/cancel
// Из IN_USE — только ADMIN на бэке.
export function cancelInspection(
  rentalId: string,
  payload: { reason?: string } = {},
): Promise<InspectionState> {
  return authPostJson<InspectionState>(v2Url(`/${rentalId}/cancel`), payload);
}
