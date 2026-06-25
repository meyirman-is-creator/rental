import { authPostJson } from "@/entities/auth/session";
import type { RentalState } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/rent/{rental_id}/extend  (только для days-тарифа)
export function extendRental(
  rentalId: string,
  payload: { days: number },
): Promise<RentalState> {
  return authPostJson<RentalState>(v2Url(`/${rentalId}/extend`), payload);
}
