import { authPostJson } from "@/entities/auth/session";
import type { RentalState } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/rent/{rental_id}/return/start
// Клиент нажал «Вернуть машину» в Drive. Идемпотентный.
// После — pipeline отдаёт next_step = "photos.after.selfie".
export function startReturn(rentalId: string): Promise<RentalState> {
  return authPostJson<RentalState>(v2Url(`/${rentalId}/return/start`), {});
}
