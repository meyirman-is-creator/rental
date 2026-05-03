import { authPostJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  InviteGuarantorRequestDto,
  InviteGuarantorResponseDto,
  MessageResponseDto,
} from "../model/types";

export function inviteGuarantor(
  payload: InviteGuarantorRequestDto,
): Promise<InviteGuarantorResponseDto> {
  const url = `${getRestApiOrigin()}/api/v2/guarantor/invite`;
  return authPostJson<InviteGuarantorResponseDto>(url, payload);
}

export function revokeSentGuarantorRequest(
  requestId: string,
): Promise<MessageResponseDto> {
  const url = `${getRestApiOrigin()}/api/v2/guarantor/sent_requests/${encodeURIComponent(
    requestId,
  )}/revoke`;
  return authPostJson<MessageResponseDto>(url);
}

export function remindSentGuarantorRequest(
  requestId: string,
): Promise<MessageResponseDto> {
  const url = `${getRestApiOrigin()}/api/v2/guarantor/sent_requests/${encodeURIComponent(
    requestId,
  )}/remind`;
  return authPostJson<MessageResponseDto>(url);
}
