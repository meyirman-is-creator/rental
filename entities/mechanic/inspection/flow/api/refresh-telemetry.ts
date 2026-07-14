import { authPostJson } from "@/entities/auth/session";
import type { InspectionTelemetry } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/mechanic-inspections/{rental_id}/telemetry/refresh
// Force-refresh: обходит кеши, дёргает live запрос к GLONASS через
// cars_v2 /vehicles/refresh/{imei}. Использует кнопка «Обновить» на
// VehicleStateCard механического inspection flow. Rate-limit на бэке
// 8 сек — при превышении 429.
export function refreshInspectionTelemetry(
  rentalId: string,
): Promise<InspectionTelemetry> {
  return authPostJson<InspectionTelemetry>(
    v2Url(`/${rentalId}/telemetry/refresh`),
  );
}
