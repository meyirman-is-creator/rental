import { authGetJson } from "@/entities/auth/session";
import type { RentalState } from "../model/types";
import { v2Url } from "./_url";

// GET /api/v2/rent/{rental_id}/state
export function getRentState(rentalId: string): Promise<RentalState> {
  return authGetJson<RentalState>(v2Url(`/${rentalId}/state`));
}
