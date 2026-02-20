import { gql } from "graphql-request";

/**
 * sign_contract from bff_service (ContractMutationMixin)
 * contractType: USER_AGREEMENT | CONSENT_TO_DATA_PROCESSING | MAIN_CONTRACT | ...
 */
export const SIGN_CONTRACT = gql`
  mutation SignContract(
    $contractType: String!
    $rentalId: String
    $guarantorRelationshipId: String
  ) {
    signContract(
      contractType: $contractType
      rentalId: $rentalId
      guarantorRelationshipId: $guarantorRelationshipId
    ) {
      id
      userId
      contractFileId
      contractType
      digitalSignature
      signedAt
      rentalId
      guarantorRelationshipId
    }
  }
`;
