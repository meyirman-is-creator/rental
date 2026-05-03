import { authPostJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  GuarantorContractType,
  MessageResponseDto,
} from "../model/types";

export function signGuarantorContract(params: {
  guarantorRelationshipId: string;
  contractType: GuarantorContractType;
}): Promise<MessageResponseDto> {
  const url = `${getRestApiOrigin()}/api/v2/guarantor/contracts/sign`;
  return authPostJson<MessageResponseDto>(url, {
    guarantor_relationship_id: params.guarantorRelationshipId,
    contract_type: params.contractType,
  });
}
