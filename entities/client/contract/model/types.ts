/** Matches bff contract.py UserContractSignature */
export interface UserContractSignature {
  id: string;
  userId: string;
  contractFileId: string;
  contractType: string;
  digitalSignature: string | null;
  signedAt: string | null;
  rentalId: string | null;
  guarantorRelationshipId: string | null;
}
