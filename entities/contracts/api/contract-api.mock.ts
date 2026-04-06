import type { UserContractSignature } from "../model/types";
import { mockState } from "@/entities/auth/api/mock-state";

const MOCK_DELAY = 400;

const MOCK_SIGNATURE =
  "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2";

export async function signContract(
  contractType: string,
  _rentalId?: string | null,
  _guarantorRelationshipId?: string | null
): Promise<UserContractSignature> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  const update: Partial<{
    userAgreementSigned: boolean;
    consentSigned: boolean;
    mainContractSigned: boolean;
    digitalSignature: string | null;
    isContractsSigned: boolean | null;
  }> = {};

  switch (contractType) {
    case "USER_AGREEMENT":
      update.userAgreementSigned = true;
      break;
    case "CONSENT_TO_DATA_PROCESSING":
      update.consentSigned = true;
      break;
    case "MAIN_CONTRACT":
      update.mainContractSigned = true;
      /* digitalSignature is created at phone entry, not here */
      break;
  }

  const user = mockState.user;
  const ua = update.userAgreementSigned ?? user.userAgreementSigned;
  const cs = update.consentSigned ?? user.consentSigned;
  const mc = update.mainContractSigned ?? user.mainContractSigned;
  if (ua && cs && mc) {
    update.isContractsSigned = true;
  }

  mockState.updateUser(update);

  return {
    id: "mock-sig-" + Date.now(),
    userId: user.id,
    contractFileId: "mock-contract-file-" + contractType,
    contractType,
    digitalSignature:
      contractType === "MAIN_CONTRACT" ? (user.digitalSignature ?? MOCK_SIGNATURE) : null,
    signedAt: new Date().toISOString(),
    rentalId: null,
    guarantorRelationshipId: null,
  };
}
