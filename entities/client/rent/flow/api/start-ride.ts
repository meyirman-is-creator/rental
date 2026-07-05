import { authPostJson } from "@/entities/auth/session";
import type { RentalState } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/rent/{rental_id}/start — кнопка «Старт».
// Списывает advance, ставит start_time = now, переводит машину в IN_USE.
// Идемпотентный: повторный вызов при уже стартованной аренде вернёт state.
export function startRentalRide(rentalId: string): Promise<RentalState> {
  return authPostJson<RentalState>(v2Url(`/${rentalId}/start`), {});
}
