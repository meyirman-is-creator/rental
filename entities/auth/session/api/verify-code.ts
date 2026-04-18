import { getRestApiOrigin, publicPostJson } from "@/shared/network";
import { saveTokens } from "../lib/token";
import { doRefresh } from "../lib/refresh";
import type { VerifyCodeV2Response } from "../model/auth-rest-dto";
import type { AuthTokens, VerifyCodeOptions } from "../model/types";

/**
 * Проверка SMS-кода: POST /api/v2/auth/verify_code.
 * Тело: phone_number, sms_code (4), опционально latitude/longitude.
 * После успеха — saveTokens(access_token, refresh_token).
 */
export async function verifyCode(
  phone: string,
  code: string,
  options?: VerifyCodeOptions,
): Promise<AuthTokens> {
  const body: Record<string, unknown> = {
    phone_number: phone,
    sms_code: code,
  };
  if (options?.latitude != null && Number.isFinite(options.latitude)) {
    body.latitude = options.latitude;
  }
  if (options?.longitude != null && Number.isFinite(options.longitude)) {
    body.longitude = options.longitude;
  }

  const data = await publicPostJson<VerifyCodeV2Response>(
    `${getRestApiOrigin()}/api/v2/auth/verify_code`,
    body,
  );
  const tokens: AuthTokens = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    tokenType: data.token_type,
  };
  saveTokens(tokens.accessToken, tokens.refreshToken);
  return tokens;
}

export async function refreshToken(): Promise<AuthTokens> {
  return doRefresh();
}
