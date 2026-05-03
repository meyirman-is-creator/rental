import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { SentGuarantorRequestsResponseDto } from "../model/types";

export function fetchSentGuarantorRequests(): Promise<SentGuarantorRequestsResponseDto> {
  const url = `${getRestApiOrigin()}/api/v2/guarantor/sent_requests`;
  return authGetJson<SentGuarantorRequestsResponseDto>(url);
}
