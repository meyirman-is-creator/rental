import { authPostJson } from "@/entities/auth/session";
import type { RentalState, RentalType } from "../model/types";
import { v2Url } from "./_url";

export interface ReserveBody {
  car_id: number | string;
  rental_type: RentalType;
  duration?: number | null;
}

// POST /api/v2/rent/reserve
export function reserveRental(body: ReserveBody): Promise<RentalState> {
  return authPostJson<RentalState>(v2Url("/reserve"), body);
}
