import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { IncomingRequestsResponseDto } from "../model/types";

export function fetchIncomingRequests(): Promise<IncomingRequestsResponseDto> {
  const url = `${getRestApiOrigin()}/api/v2/guarantor/incoming`;
  return authGetJson<IncomingRequestsResponseDto>(url);
}
