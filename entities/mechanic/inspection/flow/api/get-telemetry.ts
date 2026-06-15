import { authGetJson } from "@/entities/auth/session";
import type { InspectionTelemetry } from "../model/types";
import { v2Url } from "./_url";

// GET /api/v2/mechanic-inspections/{rental_id}/telemetry
// UX-подсказка перед /complete. Гейт всё равно на бэке.
export function getInspectionTelemetry(
  rentalId: string,
): Promise<InspectionTelemetry> {
  return authGetJson<InspectionTelemetry>(v2Url(`/${rentalId}/telemetry`));
}
