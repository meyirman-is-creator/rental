import { requestWithAuth, authGqlClient } from "@/entities/auth/lib/requestWithAuth";
import { SIGN_CONTRACT } from "./contract.graphql";
import type { UserContractSignature } from "../model/types";

export async function signContract(
  contractType: string,
  rentalId?: string | null,
  guarantorRelationshipId?: string | null
): Promise<UserContractSignature> {
  const data = await requestWithAuth(() =>
    authGqlClient.request<{
      signContract: UserContractSignature;
    }>(SIGN_CONTRACT, {
      contractType,
      rentalId: rentalId ?? null,
      guarantorRelationshipId: guarantorRelationshipId ?? null,
    })
  );
  return data.signContract;
}
