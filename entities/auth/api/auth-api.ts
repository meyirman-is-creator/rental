import { print } from "graphql";
import { gqlClient } from "@/shared/api/graphql-client";
import {
  SEND_CODE,
  VERIFY_CODE,
  REFRESH_TOKEN,
  CHANGE_EMAIL,
  VERIFY_EMAIL_CHANGE,
  RESEND_EMAIL_CODE,
  GET_ME,
  GET_MY_APPLICATION,
  GET_REGISTRATION_INFO,
  UPLOAD_DOCUMENTS,
} from "./auth.graphql";
import { saveTokens } from "../lib/token";
import { doRefresh } from "../lib/refresh";
import { requestWithAuth, authGqlClient } from "../lib/requestWithAuth";
import type {
  AuthTokens,
  OperationResult,
  User,
  Application,
  RegistrationInfo,
  DocumentUploadInput,
} from "../model/types";

export interface SendCodeOptions {
  firstName?: string | null;
  lastName?: string | null;
  middleName?: string | null;
}

export async function sendCode(
  phone: string,
  options?: SendCodeOptions
): Promise<OperationResult> {
  const variables: Record<string, unknown> = { phone };
  if (options?.firstName != null) variables.firstName = options.firstName;
  if (options?.lastName != null) variables.lastName = options.lastName;
  if (options?.middleName != null) variables.middleName = options.middleName;
  const data = await gqlClient.request<{ sendCode: OperationResult }>(
    SEND_CODE,
    variables
  );
  return data.sendCode;
}

export async function verifyCode(
  phone: string,
  code: string
): Promise<AuthTokens> {
  const data = await gqlClient.request<{ verifyCode: AuthTokens }>(
    VERIFY_CODE,
    { phone, code }
  );
  const tokens = data.verifyCode;
  saveTokens(tokens.accessToken, tokens.refreshToken);
  return tokens;
}

/** Refresh tokens using refresh token from cookies. Use when access token is expired. */
export async function refreshToken(): Promise<AuthTokens> {
  return doRefresh();
}

export async function changeEmail(email: string): Promise<OperationResult> {
  const data = await requestWithAuth(() =>
    authGqlClient.request<{ changeEmail: OperationResult }>(CHANGE_EMAIL, { email })
  );
  return data.changeEmail;
}

export async function verifyEmailChange(
  code: string,
  email: string
): Promise<OperationResult> {
  const data = await requestWithAuth(() =>
    authGqlClient.request<{ verifyEmailChange: OperationResult }>(
      VERIFY_EMAIL_CHANGE,
      { code, email }
    )
  );
  return data.verifyEmailChange;
}

export async function resendEmailCode(): Promise<OperationResult> {
  const data = await requestWithAuth(() =>
    authGqlClient.request<{ resendEmailCode: OperationResult }>(RESEND_EMAIL_CODE)
  );
  return data.resendEmailCode;
}

export async function getMe(): Promise<User> {
  const data = await requestWithAuth(() =>
    authGqlClient.request<{ me: User }>(GET_ME)
  );
  return data.me;
}

export interface GetMeWithServerTimeResult {
  user: User;
  serverTimeOffsetMs: number;
}

export async function getMeWithServerTime(): Promise<GetMeWithServerTimeResult> {
  const result = await requestWithAuth(async () => {
    const res = await authGqlClient.rawRequest<{ me: User }>(
      typeof GET_ME === "string" ? GET_ME : print(GET_ME),
      {}
    );
    if (res.errors?.length) {
      const err = new Error(res.errors[0]?.message ?? "GraphQL error");
      (err as Error & { response?: { status: number } }).response = {
        status: res.status,
      };
      throw err;
    }
    const user = res.data.me;
    const dateHeader = res.headers.get("Date");
    let serverTimeOffsetMs = 0;
    if (dateHeader) {
      const serverMs = new Date(dateHeader).getTime();
      const clientMs = Date.now();
      serverTimeOffsetMs = clientMs - serverMs;
    }
    return { user, serverTimeOffsetMs };
  });
  return result;
}

export async function getMyApplication(): Promise<Application | null> {
  const data = await requestWithAuth(() =>
    authGqlClient.request<{ myApplication: Application | null }>(GET_MY_APPLICATION)
  );
  return data.myApplication;
}

export async function getRegistrationInfo(): Promise<RegistrationInfo> {
  const data = await requestWithAuth(() =>
    authGqlClient.request<{ registrationInfo: RegistrationInfo }>(
      GET_REGISTRATION_INFO
    )
  );
  return data.registrationInfo;
}

/** Strip time/tz from ISO datetime → YYYY-MM-DD (identity-service expects date only). */
function toDateOnly(v: string | null | undefined): string | null {
  if (v == null) return null;
  const s = v.trim();
  if (!s) return null;
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : s;
}

const DATE_FIELDS = new Set(["birthDate", "idCardExpiry", "driversLicenseExpiry"]);

/** Build variables-safe object for GraphQL (no undefined; dates normalized to YYYY-MM-DD). */
function cleanDocumentInput(
  input: DocumentUploadInput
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

export async function uploadDocuments(
  input: DocumentUploadInput
): Promise<Application> {
  const variables = { input: cleanDocumentInput(input) };
  const data = await requestWithAuth(() =>
    authGqlClient.request<{ uploadDocuments: Application }>(
      UPLOAD_DOCUMENTS,
      variables
    )
  );
  return data.uploadDocuments;
}
