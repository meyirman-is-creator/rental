import { authPostJson } from "@/entities/auth/session";
import type { InspectionState } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/mechanic-inspections/{rental_id}/guide/ack
//
// Подтверждает прочтение шага «Завершение аренды». Бэк ставит
// `mechanic_inspection_guide_read_at`, пишет `inspection_events`
// (guide_read + command_sent) и шлёт `close_locks` на машину.
// Идемпотентно: повторный вызов — no-op, возвращает свежий state.
export function ackInspectionGuide(
  rentalId: string,
): Promise<InspectionState> {
  return authPostJson<InspectionState>(v2Url(`/${rentalId}/guide/ack`), {});
}
