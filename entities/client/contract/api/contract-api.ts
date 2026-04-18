import { getRestApiOrigin } from "@/shared/network";
import { authPostJson } from "@/entities/auth/session";
import type { UserContractSignature } from "../model/types";

interface ContractSignResponseV2 {
  id: string;
  user_id: string;
  contract_file_id: string;
  contract_type: string;
  digital_signature: string;
  signed_at: string;
  rental_id?: string | null;
  guarantor_relationship_id?: string | null;
  already_signed?: boolean | null;
}

/**
 * POST `/api/v2/auth/contract_sign` — `contract_type` как строковое значение бэкенд-enum:
 * `user_agreement`, `consent_to_data_processing`, `main_contract`, …
 */
export async function signContract(
  contractType: string,
  rentalId?: string | null,
  guarantorRelationshipId?: string | null,
): Promise<UserContractSignature> {
  const data = await authPostJson<ContractSignResponseV2>(
    `${getRestApiOrigin()}/api/v2/auth/contract_sign`,
    {
      contract_type: contractType,
      rental_id: rentalId ?? undefined,
      guarantor_relationship_id: guarantorRelationshipId ?? undefined,
    },
  );
  return {
    id: data.id,
    userId: data.user_id,
    contractFileId: data.contract_file_id,
    contractType: data.contract_type,
    digitalSignature: data.digital_signature,
    signedAt: data.signed_at,
    rentalId: data.rental_id ?? null,
    guarantorRelationshipId: data.guarantor_relationship_id ?? null,
  };
}
