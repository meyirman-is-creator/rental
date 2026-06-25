import { authPostJson } from "@/entities/auth/session";
import type { RentalState } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/rent/{rental_id}/cancel
export function cancelRental(
  rentalId: string,
  body: { reason?: string } = {},
): Promise<RentalState> {
  return authPostJson<RentalState>(v2Url(`/${rentalId}/cancel`), body);
}
