import { requestWithAuth, authGqlClient } from "@/entities/auth/lib/requestWithAuth";
import { SET_CITIZEN_KZ } from "./client.graphql";

export async function setCitizenKz(isCitizenKz: boolean): Promise<{ id: string; isCitizenKz: boolean }> {
  const data = await requestWithAuth(() =>
    authGqlClient.request<{
      setCitizenKz: { id: string; isCitizenKz: boolean };
    }>(SET_CITIZEN_KZ, { isCitizenKz })
  );
  return data.setCitizenKz;
}
