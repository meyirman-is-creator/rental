/**
 * Сырые JSON-ответы REST auth v2 (snake_case). Используются только в api/auth-api.
 */

export interface SendSmsV2Response {
  message: string;
  fcm_token?: string | null;
  delivery_method?: string | null;
  needs_profile?: boolean | null;
}

export interface VerifyCodeV2Response {
  access_token: string;
  refresh_token: string;
  token_type: string;
}
