export type CheckPaymentStatus = "completed" | "failed" | "pending";

export interface CheckPaymentResponse {
  error: boolean;
  status?: CheckPaymentStatus;
  message?: string;
  amount?: number | null;
  balance?: number | null;
  bonus?: number | null;
}
