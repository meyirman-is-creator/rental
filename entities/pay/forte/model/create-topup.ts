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
