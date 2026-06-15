import { authPostJson } from "@/entities/auth/session";
import type { InspectionState } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/mechanic-inspections/accept
// Идемпотентно для того же механика; 409 если занято другим.
export function postAcceptInspection(payload: {
  car_id: string;
}): Promise<InspectionState> {
  return authPostJson<InspectionState>(v2Url("/accept"), payload);
}
