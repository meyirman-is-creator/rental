import { authPostJson } from "@/entities/auth/session";
import type { RentalState } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/rent/{rental_id}/complete
export function completeRental(
  rentalId: string,
  payload: { rating?: number; comment?: string } = {},
): Promise<RentalState> {
  return authPostJson<RentalState>(v2Url(`/${rentalId}/complete`), payload);
}
