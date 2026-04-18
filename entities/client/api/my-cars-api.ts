import { authGetJson, getRestApiOrigin } from "@/shared/api/rest-client";
import type { MyCarsResponse } from "@/shared/types/my-car";

export async function fetchMyCars(): Promise<MyCarsResponse> {
  return authGetJson<MyCarsResponse>(`${getRestApiOrigin()}/api/v2/my-cars`);
}
