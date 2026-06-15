import { authPostJson } from "@/entities/auth/session";
import type { InspectionState } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/mechanic-inspections/{rental_id}/start
// На 400 бэк возвращает список недостающего (договоры / before-фото).
export function startInspection(rentalId: string): Promise<InspectionState> {
  return authPostJson<InspectionState>(v2Url(`/${rentalId}/start`));
}
