export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}

export interface OperationResult {
  success: boolean;
  message: string | null;
}

/** Параметры POST /api/v2/auth/registration/send_sms (клиентский слой). */
export interface RegistrationSendSmsOptions {
  firstName?: string | null;
  lastName?: string | null;
  middleName?: string | null;
  email?: string | null;
  promoCode?: string | null;
  axis?: boolean | null;
}

/** Опции POST /api/v2/auth/verify_code (опционально latitude/longitude). */
export interface VerifyCodeOptions {
  latitude?: number | null;
  longitude?: number | null;
}
