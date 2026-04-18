import { getRestApiOrigin, publicPostJson } from "@/shared/network";
import type { SendSmsV2Response } from "../model/auth-rest-dto";
import type {
  OperationResult,
  RegistrationSendSmsOptions,
} from "../model/types";

function mapSendSmsV2ToOperationResult(
  data: SendSmsV2Response,
): OperationResult {
  return { success: true, message: data.message ?? null };
}

function buildRegistrationSendSmsBody(
  phone_number: string,
  options?: RegistrationSendSmsOptions,
): Record<string, unknown> {
  const body: Record<string, unknown> = { phone_number };
  const trim = (s: string | null | undefined) => s?.trim();
  const fn = trim(options?.firstName);
  const ln = trim(options?.lastName);
  const mn = trim(options?.middleName);
  const em = trim(options?.email);
  if (fn) body.first_name = fn;
  if (ln) body.last_name = ln;
  if (mn) body.middle_name = mn;
  if (em) body.email = em;
  const pc = trim(options?.promoCode);
  if (pc) body.promo_code = pc;
  if (options?.axis != null) body.axis = options.axis;
  return body;
}

export async function sendLoginSms(phone: string): Promise<OperationResult> {
  const data = await publicPostJson<SendSmsV2Response>(
    `${getRestApiOrigin()}/api/v2/auth/login/send_sms`,
    { phone_number: phone },
  );
  return mapSendSmsV2ToOperationResult(data);
}

export async function sendRegistrationSms(
  phone: string,
  options?: RegistrationSendSmsOptions,
): Promise<OperationResult> {
  const data = await publicPostJson<SendSmsV2Response>(
    `${getRestApiOrigin()}/api/v2/auth/registration/send_sms`,
    buildRegistrationSendSmsBody(phone, options),
  );
  return mapSendSmsV2ToOperationResult(data);
}
