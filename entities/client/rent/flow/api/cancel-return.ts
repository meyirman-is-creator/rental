import { authPostJson } from "@/entities/auth/session";
import type { RentalState } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/rent/{rental_id}/return/cancel
// Клиент случайно нажал «Завершить аренду» — сбрасываем
// return_started_at в null. Идемпотентный. Бэк возвращает 409 если
// after-селфи уже сделано (`after_selfie_already_done` / для owner —
// `after_progress_started`) или гайд прочитан (`guide_already_read`).
export function cancelReturn(rentalId: string): Promise<RentalState> {
  return authPostJson<RentalState>(v2Url(`/${rentalId}/return/cancel`), {});
}
