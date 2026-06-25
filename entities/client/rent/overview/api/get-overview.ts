import { authGetJson } from "@/entities/auth/session";
import { v2Url } from "../../flow/api/_url";
import type { RentalOverview } from "../model/types";

// GET /api/v2/rent/{rental_id}/overview
export function getRentOverview(rentalId: string): Promise<RentalOverview> {
  return authGetJson<RentalOverview>(v2Url(`/${rentalId}/overview`));
}
