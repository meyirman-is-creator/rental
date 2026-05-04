import { authPostJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";

export interface CreateTopupRequest {
  amount: number;
  promo_code?: string | null;
}

export interface CreateTopupResponse {
  error: boolean;
  message?: string;
  payment_token?: string;
  redirect_url?: string;
  tracking_id?: string;
}

export function createTopup(
  body: CreateTopupRequest,
): Promise<CreateTopupResponse> {
  const url = `${getRestApiOrigin()}/api/v2/payments/forte/create`;
  return authPostJson<CreateTopupResponse>(url, body);
}
