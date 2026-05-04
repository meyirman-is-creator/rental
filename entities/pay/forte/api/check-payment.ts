import { authPostJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { CheckPaymentResponse } from "../model/check-payment";

export function checkPayment(
  trackingId: string,
): Promise<CheckPaymentResponse> {
  const url = `${getRestApiOrigin()}/api/v2/payments/forte/check`;
  return authPostJson<CheckPaymentResponse>(url, { tracking_id: trackingId });
}
