import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { MyClientsResponseDto } from "../model/types";

export function fetchMyClients(): Promise<MyClientsResponseDto> {
  const url = `${getRestApiOrigin()}/api/v2/guarantor/my_clients`;
  return authGetJson<MyClientsResponseDto>(url);
}
