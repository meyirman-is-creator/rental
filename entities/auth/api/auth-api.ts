import { createGraphQLClient, gqlClient } from "@/shared/api/graphql-client";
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
} from "./auth.graphql";
import { saveTokens, getRefreshToken } from "../lib/token";
import type {
  AuthTokens,
  OperationResult,
  User,
  Application,
  RegistrationInfo,
} from "../model/types";

export async function sendCode(phone: string): Promise<OperationResult> {
  const data = await gqlClient.request<{ sendCode: OperationResult }>(
    SEND_CODE,
    { phone }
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

export async function refreshToken(): Promise<AuthTokens> {
  const currentRefreshToken = getRefreshToken();
  if (!currentRefreshToken) {
    throw new Error("No refresh token available");
  }

  const data = await gqlClient.request<{ refreshToken: AuthTokens }>(
    REFRESH_TOKEN,
    { refreshToken: currentRefreshToken }
  );
  const tokens = data.refreshToken;
  saveTokens(tokens.accessToken, tokens.refreshToken);
  return tokens;
}

export async function changeEmail(email: string): Promise<OperationResult> {
  const client = createGraphQLClient();
  const data = await client.request<{ changeEmail: OperationResult }>(
    CHANGE_EMAIL,
    { email }
  );
  return data.changeEmail;
}

export async function verifyEmailChange(
  code: string,
  email: string
): Promise<OperationResult> {
  const client = createGraphQLClient();
  const data = await client.request<{ verifyEmailChange: OperationResult }>(
    VERIFY_EMAIL_CHANGE,
    { code, email }
  );
  return data.verifyEmailChange;
}

export async function resendEmailCode(): Promise<OperationResult> {
  const client = createGraphQLClient();
  const data = await client.request<{ resendEmailCode: OperationResult }>(
    RESEND_EMAIL_CODE
  );
  return data.resendEmailCode;
}

export async function getMe(): Promise<User> {
  const client = createGraphQLClient();
  const data = await client.request<{ me: User }>(GET_ME);
  return data.me;
}

export async function getMyApplication(): Promise<Application | null> {
  const client = createGraphQLClient();
  const data = await client.request<{ myApplication: Application | null }>(
    GET_MY_APPLICATION
  );
  return data.myApplication;
}

export async function getRegistrationInfo(): Promise<RegistrationInfo> {
  const client = createGraphQLClient();
  const data = await client.request<{ registrationInfo: RegistrationInfo }>(
    GET_REGISTRATION_INFO
  );
  return data.registrationInfo;
}
