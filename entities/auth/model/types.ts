export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}

export interface OperationResult {
  success: boolean;
  message: string | null;
}

/** Matches bff identity.py User */
export interface User {
  id: string;
  shortId: string | null;
  phone: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  middleName: string | null;
  birthDate: string | null;
  locale: string | null;
  iin: string | null;
  passportNumber: string | null;
  driversLicenseExpiry: string | null;
  isCitizenKz: boolean | null;
  digitalSignature: string | null;
  role: string | null;
  autoClass: string | null;
  canExitZone: boolean;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  isDocumentsUploaded: boolean;
  isCertificatesUploaded: boolean;
  isActive: boolean;
  isBlocked: boolean;
  emailStatus: string | null;
  bounceCount: number;
  lastBounceAt: string | null;
  selfieUrl: string | null;
  documentFrontUrl: string | null;
  documentBackUrl: string | null;
  rating: number | null;
  lastActivityAt: string | null;
  adminComment: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  userAgreementSigned: boolean;
  consentSigned: boolean;
  mainContractSigned: boolean;
  /** Подтверждение ознакомления с договором (из sign_contracts.contract_read.confirmed или legacy is_contract_read). */
  contractReadConfirmed: boolean;
  /** UUID пользователя из бэка, если не все договоры подписаны (sign_contracts.user_uid). */
  signContractUserUid: string | null;
  isInformationsFilled: boolean | null;
  isContractsSigned: boolean | null;
  isPhotosUploaded: boolean | null;
}

/** Matches bff identity.py Application */
export interface Application {
  id: string;
  userId: string;
  status: string;
  financierStatus: string | null;
  mvdStatus: string | null;
  rejectionReason: string | null;
  selfieWithLicenseUrl: string | null;
  driversLicenseUrl: string | null;
  idCardExpiry: string | null;
  iin: string | null;
  psychNeurologyCertificateUrl: string | null;
  narcologyCertificateUrl: string | null;
  pensionContributionsCertificateUrl: string | null;
  financierReviewedBy: string | null;
  financierReviewedAt: string | null;
  mvdReviewedBy: string | null;
  mvdReviewedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

/** Input for uploadDocuments mutation — matches bff DocumentUploadInput (camelCase in GraphQL). All fields optional. */
export interface DocumentUploadInput {
  firstName?: string | null;
  lastName?: string | null;
  middleName?: string | null;
  birthDate?: string | null;
  iin?: string | null;
  passportNumber?: string | null;
  idCardExpiry?: string | null;
  driversLicenseExpiry?: string | null;
  email?: string | null;
  isCitizenKz?: boolean;
  documentFrontUrl?: string | null;
  documentBackUrl?: string | null;
  driversLicenseUrl?: string | null;
  selfieWithLicenseUrl?: string | null;
  selfieUrl?: string | null;
  psychNeurologyCertificateUrl?: string | null;
  pensionContributionsCertificateUrl?: string | null;
}

/** Matches bff identity.py RegistrationInfo */
export interface RegistrationInfo {
  stage: string;
  isPhoneVerified: boolean;
  isNameFilled: boolean;
  isDocumentsUploaded: boolean;
  isEmailVerified: boolean;
  hasSelfie: boolean;
  hasApplication: boolean;
  applicationStatus: string | null;
  role: string;
  nextStep: string;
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

/** Результат getMeWithServerTime: профиль + смещение времени по заголовку Date. */
export interface GetMeWithServerTimeResult {
  user: User;
  serverTimeOffsetMs: number;
}
