import { gql } from "graphql-request";

/**
 * setCitizenKz from bff identity mutation
 */
export const SET_CITIZEN_KZ = gql`
  mutation SetCitizenKz($isCitizenKz: Boolean!) {
    setCitizenKz(isCitizenKz: $isCitizenKz) {
      id
      isCitizenKz
    }
  }
`;
