import { authGetJson } from "@/entities/auth/session";
import { v2Url } from "../../flow/api/_url";
import type { RentRoute } from "../model/types";

// GET /api/v2/rent/{rental_id}/route
export function getRentRoute(rentalId: string): Promise<RentRoute> {
  return authGetJson<RentRoute>(v2Url(`/${rentalId}/route`));
}
