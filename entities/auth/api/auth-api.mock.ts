import { saveTokens } from "../lib/token";
import { mockState } from "./mock-state";
import type {
  AuthTokens,
  OperationResult,
  User,
  Application,
  RegistrationInfo,
  DocumentUploadInput,
} from "../model/types";
import type { SendCodeOptions, GetMeWithServerTimeResult } from "./auth-api";

const MOCK_DELAY = 400;

/** Electronic signature is created when user enters phone, not when signing contracts. */
const MOCK_SIGNATURE =
  "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2";

function delay(ms = MOCK_DELAY): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export async function sendCode(
  phone: string,
  options?: SendCodeOptions
): Promise<OperationResult> {
  await delay();
  mockState.updateUser({
    phone,
    firstName: options?.firstName ?? null,
    lastName: options?.lastName ?? null,
    middleName: options?.middleName ?? null,
    digitalSignature: MOCK_SIGNATURE,
  });
  return { success: true, message: null };
}

export async function verifyCode(
  _phone: string,
  _code: string
): Promise<AuthTokens> {
  await delay();
  const tokens: AuthTokens = {
    accessToken: "mock-access-" + Date.now(),
    refreshToken: "mock-refresh-" + Date.now(),
    tokenType: "Bearer",
  };
  saveTokens(tokens.accessToken, tokens.refreshToken);
  mockState.updateUser({ isPhoneVerified: true });
  return tokens;
}

export async function refreshToken(): Promise<AuthTokens> {
  await delay(100);
  const tokens: AuthTokens = {
    accessToken: "mock-access-" + Date.now(),
    refreshToken: "mock-refresh-" + Date.now(),
    tokenType: "Bearer",
  };
  saveTokens(tokens.accessToken, tokens.refreshToken);
  return tokens;
}

export async function changeEmail(email: string): Promise<OperationResult> {
  await delay();
  mockState.updateUser({ email });
  return { success: true, message: null };
}

export async function verifyEmailChange(
  _code: string,
  email: string
): Promise<OperationResult> {
  await delay();
  mockState.updateUser({
    email,
    isEmailVerified: true,
    emailStatus: "verified",
  });
  return { success: true, message: null };
}

export async function resendEmailCode(): Promise<OperationResult> {
  await delay();
  return { success: true, message: null };
}

export async function getMe(): Promise<User> {
  await delay(150);
  return mockState.user;
}

export async function getMeWithServerTime(): Promise<GetMeWithServerTimeResult> {
  await delay(150);
  return { user: mockState.user, serverTimeOffsetMs: 0 };
}

export async function getMyApplication(): Promise<Application | null> {
  await delay(150);
  return mockState.application;
}

export async function getRegistrationInfo(): Promise<RegistrationInfo> {
  await delay(150);
  const u = mockState.user;
  return {
    stage: "registration",
    isPhoneVerified: u.isPhoneVerified,
    isNameFilled: !!u.firstName,
    isDocumentsUploaded: u.isDocumentsUploaded,
    isEmailVerified: u.isEmailVerified,
    hasSelfie: !!u.selfieUrl,
    hasApplication: true,
    applicationStatus: mockState.application.status,
    role: u.role ?? "client",
    nextStep: "next",
  };
}

export async function uploadDocuments(
  input: DocumentUploadInput
): Promise<Application> {
  await delay(600);

  const userUpdate: Partial<User> = {};
  if (input.firstName !== undefined) userUpdate.firstName = input.firstName;
  if (input.lastName !== undefined) userUpdate.lastName = input.lastName;
  if (input.middleName !== undefined) userUpdate.middleName = input.middleName;
  if (input.birthDate !== undefined) userUpdate.birthDate = input.birthDate;
  if (input.iin !== undefined) userUpdate.iin = input.iin;
  if (input.passportNumber !== undefined)
    userUpdate.passportNumber = input.passportNumber;
  if (input.isCitizenKz !== undefined)
    userUpdate.isCitizenKz = input.isCitizenKz;
  if (input.documentFrontUrl !== undefined)
    userUpdate.documentFrontUrl = input.documentFrontUrl;
  if (input.documentBackUrl !== undefined)
    userUpdate.documentBackUrl = input.documentBackUrl;
  if (input.selfieUrl !== undefined) userUpdate.selfieUrl = input.selfieUrl;
  if (input.driversLicenseExpiry !== undefined)
    userUpdate.driversLicenseExpiry = input.driversLicenseExpiry;

  if (input.firstName && input.lastName && input.birthDate) {
    userUpdate.isInformationsFilled = true;
  }
  if (input.selfieUrl || input.documentFrontUrl) {
    userUpdate.isPhotosUploaded = true;
  }
  if (
    input.psychNeurologyCertificateUrl &&
    input.pensionContributionsCertificateUrl
  ) {
    userUpdate.isCertificatesUploaded = true;
  }

  mockState.updateUser(userUpdate);

  return mockState.updateApplication({
    selfieWithLicenseUrl: input.selfieWithLicenseUrl ?? null,
    driversLicenseUrl: input.driversLicenseUrl ?? null,
    iin: input.iin ?? null,
    psychNeurologyCertificateUrl:
      input.psychNeurologyCertificateUrl ?? null,
    pensionContributionsCertificateUrl:
      input.pensionContributionsCertificateUrl ?? null,
  });
}
