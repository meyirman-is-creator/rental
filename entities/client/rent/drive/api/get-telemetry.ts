import { authGetJson } from "@/entities/auth/session";
import { v2Url } from "../../flow/api/_url";
import type { RentTelemetry } from "../model/types";

// GET /api/v2/rent/{rental_id}/telemetry
export function getRentTelemetry(rentalId: string): Promise<RentTelemetry> {
  return authGetJson<RentTelemetry>(v2Url(`/${rentalId}/telemetry`));
}
