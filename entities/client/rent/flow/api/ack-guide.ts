import { authPostJson } from "@/entities/auth/session";
import type { RentalState } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/rent/{rental_id}/guide/ack
// Идемпотентный: повторный вызов не меняет timestamp.
export function ackRentGuide(rentalId: string): Promise<RentalState> {
  return authPostJson<RentalState>(v2Url(`/${rentalId}/guide/ack`), {});
}
