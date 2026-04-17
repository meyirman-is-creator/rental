import {
  getRestApiOrigin,
  publicPostJson,
  authGetJson,
  authPostJson,
  authPostEmpty,
  authPatchFormData,
  authFetch,
} from "@/shared/api/rest-client";
import { saveTokens } from "../lib/token";
import { doRefresh } from "../lib/refresh";
import {
  mapUserMePayload,
  mapUserMeToApplication,
  mapUserMeToRegistrationInfo,
} from "../lib/map-user-me";
import type { SendSmsV2Response, VerifyCodeV2Response } from "../model/auth-rest-dto";
import type {
  AuthTokens,
  OperationResult,
  User,
  Application,
  RegistrationInfo,
  DocumentUploadInput,
  RegistrationSendSmsOptions,
  VerifyCodeOptions,
  GetMeWithServerTimeResult,
} from "../model/types";

function mapSendSmsV2ToOperationResult(data: SendSmsV2Response): OperationResult {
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

export async function changeEmail(email: string): Promise<OperationResult> {
  const res = await authPostJson<{ message: string; email?: string }>(
    `${getRestApiOrigin()}/auth/change_email/request`,
    { new_email: email },
  );
  return { success: true, message: res.message ?? null };
}

export async function verifyEmailChange(
  code: string,
  email: string,
): Promise<OperationResult> {
  const res = await authPostJson<{ message: string }>(
    `${getRestApiOrigin()}/auth/change_email/verify`,
    { code, new_email: email },
  );
  return { success: true, message: res.message ?? null };
}

export async function resendEmailCode(): Promise<OperationResult> {
  await authPostEmpty(`${getRestApiOrigin()}/auth/resend_email_code/`);
  return { success: true, message: null };
}

export async function getMe(): Promise<User> {
  const raw = await authGetJson<Record<string, unknown>>(
    `${getRestApiOrigin()}/api/v2/auth/user/me`,
  );
  return mapUserMePayload(raw as Record<string, any>);
}

export async function getMeWithServerTime(): Promise<GetMeWithServerTimeResult> {
  const res = await authFetch(`${getRestApiOrigin()}/api/v2/auth/user/me`, {
    method: "GET",
  });
  const raw = (await res.json()) as Record<string, any>;
  const dateHeader = res.headers.get("Date");
  let serverTimeOffsetMs = 0;
  if (dateHeader) {
    const serverMs = new Date(dateHeader).getTime();
    serverTimeOffsetMs = Date.now() - serverMs;
  }
  return {
    user: mapUserMePayload(raw),
    serverTimeOffsetMs,
  };
}

export async function getMyApplication(): Promise<Application | null> {
  const raw = await authGetJson<Record<string, unknown>>(
    `${getRestApiOrigin()}/api/v2/auth/user/me`,
  );
  const r = raw as Record<string, any>;
  const u = mapUserMePayload(r);
  return mapUserMeToApplication(r, u.id);
}

export async function getRegistrationInfo(): Promise<RegistrationInfo> {
  const raw = await authGetJson<Record<string, unknown>>(
    `${getRestApiOrigin()}/api/v2/auth/user/me`,
  );
  const r = raw as Record<string, any>;
  const u = mapUserMePayload(r);
  const app = mapUserMeToApplication(r, u.id);
  return mapUserMeToRegistrationInfo(u, app);
}

function toDateOnly(v: string | null | undefined): string | null {
  if (v == null) return null;
  const s = v.trim();
  if (!s) return null;
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : s;
}

const DATE_FIELDS = new Set(["birthDate", "idCardExpiry", "driversLicenseExpiry"]);

function cleanDocumentInput(
  input: DocumentUploadInput,
): Record<string, string | boolean | null> {
  const keys: (keyof DocumentUploadInput)[] = [
    "firstName",
    "lastName",
    "middleName",
    "birthDate",
    "iin",
    "passportNumber",
    "idCardExpiry",
    "driversLicenseExpiry",
    "email",
    "isCitizenKz",
    "documentFrontUrl",
    "documentBackUrl",
    "driversLicenseUrl",
    "selfieWithLicenseUrl",
    "selfieUrl",
    "psychNeurologyCertificateUrl",
    "pensionContributionsCertificateUrl",
  ];
  const out: Record<string, string | boolean | null> = {};
  for (const k of keys) {
    const v = input[k];
    if (v !== undefined) {
      out[k] = DATE_FIELDS.has(k) ? toDateOnly(v as string) : (v as string | boolean | null);
    }
  }
  return out;
}

const URL_FIELD_TO_FORM: Partial<Record<keyof DocumentUploadInput, string>> = {
  documentFrontUrl: "id_front",
  documentBackUrl: "id_back",
  driversLicenseUrl: "drivers_license",
  selfieWithLicenseUrl: "selfie_with_license",
  selfieUrl: "selfie",
  psychNeurologyCertificateUrl: "psych_neurology_certificate",
  pensionContributionsCertificateUrl: "pension_contributions_certificate",
};

const TEXT_FIELD_TO_FORM: Partial<Record<keyof DocumentUploadInput, string>> = {
  firstName: "first_name",
  lastName: "last_name",
  middleName: "middle_name",
  birthDate: "birth_date",
  iin: "iin",
  passportNumber: "passport_number",
  idCardExpiry: "id_card_expiry",
  driversLicenseExpiry: "drivers_license_expiry",
  email: "email",
};

async function appendFileFromUrl(
  fd: FormData,
  field: string,
  url: string | null | undefined,
): Promise<void> {
  if (!url?.trim()) return;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch document file: ${field}`);
  const blob = await res.blob();
  const name = url.split("/").pop()?.split("?")[0] || "upload.bin";
  fd.append(field, new File([blob], name, { type: blob.type || "application/octet-stream" }));
}

/** Поля multipart для PATCH /api/v2/auth/upload_documents (kyc.py). */
export type KycUploadFormField =
  | "id_front"
  | "id_back"
  | "drivers_license"
  | "selfie_with_license"
  | "selfie"
  | "psych_neurology_certificate"
  | "pension_contributions_certificate";

/**
 * Загрузка файлов документов напрямую в KYC (без /api/v1/storage/upload).
 * По умолчанию overwrite=true — можно перезаписать уже загруженный документ.
 */
export async function patchUploadDocumentFiles(
  files: Partial<Record<KycUploadFormField, File | Blob>>,
  options?: { overwrite?: boolean },
): Promise<void> {
  const fd = new FormData();
  let hasFile = false;
  for (const [key, file] of Object.entries(files) as [KycUploadFormField, File | Blob | undefined][]) {
    if (file == null) continue;
    // browser-image-compression и воркеры иногда отдают Blob без прототипа File
    if (file instanceof Blob) {
      if (file instanceof File) {
        fd.append(key, file);
      } else {
        fd.append(key, file, `${key}.jpg`);
      }
      hasFile = true;
    }
  }
  if (!hasFile) return;
  const overwrite = options?.overwrite !== false;
  fd.append("overwrite", overwrite ? "true" : "false");
  await authPatchFormData(
    `${getRestApiOrigin()}/api/v2/auth/upload_documents`,
    fd,
  );
}

export async function uploadDocuments(
  input: DocumentUploadInput,
  options?: { overwrite?: boolean },
): Promise<Application> {
  const cleaned = cleanDocumentInput(input);
  const fd = new FormData();

  for (const [k, formKey] of Object.entries(URL_FIELD_TO_FORM)) {
    const key = k as keyof DocumentUploadInput;
    const val = cleaned[key];
    if (typeof val === "string" && val) {
      await appendFileFromUrl(fd, formKey, val);
    }
  }

  for (const [k, formKey] of Object.entries(TEXT_FIELD_TO_FORM)) {
    const key = k as keyof DocumentUploadInput;
    const val = cleaned[key];
    if (val !== undefined && val !== null && val !== "") {
      fd.append(formKey, String(val));
    }
  }

  if (cleaned.isCitizenKz !== undefined && cleaned.isCitizenKz !== null) {
    fd.append("is_citizen_kz", cleaned.isCitizenKz ? "true" : "false");
  }

  fd.append("overwrite", options?.overwrite ? "true" : "false");

  await authPatchFormData(
    `${getRestApiOrigin()}/api/v2/auth/upload_documents`,
    fd,
  );

  const app = await getMyApplication();
  if (!app) throw new Error("Failed to load application after upload");
  return app;
}
