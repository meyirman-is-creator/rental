import { authPostJson } from "@/entities/auth/session";
import type { ContractType, RentalState } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/rent/{rental_id}/contracts/sign
// appendix_7_1 → авто-старт аренды; appendix_7_2 → финализация биллинга.
export function signRentContract(
  rentalId: string,
  payload: { contract_type: ContractType },
): Promise<RentalState> {
  return authPostJson<RentalState>(
    v2Url(`/${rentalId}/contracts/sign`),
    payload,
  );
}
