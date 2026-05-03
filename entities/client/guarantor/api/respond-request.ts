import { authPostJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  AcceptRequestResponseDto,
  MessageResponseDto,
} from "../model/types";

export function acceptIncomingRequest(
  requestId: string,
): Promise<AcceptRequestResponseDto> {
  const url = `${getRestApiOrigin()}/api/v2/guarantor/${encodeURIComponent(requestId)}/accept`;
  return authPostJson<AcceptRequestResponseDto>(url);
}

export function rejectIncomingRequest(
  requestId: string,
): Promise<MessageResponseDto> {
  const url = `${getRestApiOrigin()}/api/v2/guarantor/${encodeURIComponent(requestId)}/reject`;
  return authPostJson<MessageResponseDto>(url);
}
