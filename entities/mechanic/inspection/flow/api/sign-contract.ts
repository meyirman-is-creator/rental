import { authPostJson } from "@/entities/auth/session";
import type { ContractType, InspectionState } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/mechanic-inspections/{rental_id}/contracts/sign
export function signContract(
  rentalId: string,
  payload: { contract_type: ContractType },
): Promise<InspectionState> {
  return authPostJson<InspectionState>(
    v2Url(`/${rentalId}/contracts/sign`),
    payload,
  );
}
