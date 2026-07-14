import { authPostJson } from "@/entities/auth/session";
import { v2Url } from "../../flow/api/_url";
import type { RentTelemetry } from "../model/types";

// POST /api/v2/rent/{rental_id}/telemetry/refresh
// Force-refresh: обходит все кеши, дёргает live запрос к GLONASS через
// cars_v2 /vehicles/refresh/{imei}. Использует кнопка «Обновить» на
// VehicleStateCard. Rate-limit на бэке 8 сек — при превышении 429.
export function refreshRentTelemetry(rentalId: string): Promise<RentTelemetry> {
  return authPostJson<RentTelemetry>(v2Url(`/${rentalId}/telemetry/refresh`));
}
