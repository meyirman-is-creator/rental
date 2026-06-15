import { authPostJson } from "@/entities/auth/session";
import type { InspectionState } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/mechanic-inspections/{rental_id}/complete
// На 400 — нехватка after-фото, акта возврата или провал телеметрии.
export function completeInspection(
  rentalId: string,
  payload: { rating: number; comment?: string },
): Promise<InspectionState> {
  return authPostJson<InspectionState>(v2Url(`/${rentalId}/complete`), payload);
}
