import { authPostJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";

export type CheckPaymentStatus = "completed" | "failed" | "pending";

export interface CheckPaymentResponse {
  error: boolean;
  status?: CheckPaymentStatus;
  message?: string;
  amount?: number | null;
  balance?: number | null;
  bonus?: number | null;
}

export function checkPayment(
  trackingId: string,
): Promise<CheckPaymentResponse> {
  const url = `${getRestApiOrigin()}/api/v2/payments/forte/check`;
  return authPostJson<CheckPaymentResponse>(url, { tracking_id: trackingId });
}
