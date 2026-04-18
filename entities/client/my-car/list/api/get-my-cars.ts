import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { MyCarsResponse } from "../model/types";

export async function fetchMyCars(): Promise<MyCarsResponse> {
  return authGetJson<MyCarsResponse>(`${getRestApiOrigin()}/api/v2/my-cars`);
}
