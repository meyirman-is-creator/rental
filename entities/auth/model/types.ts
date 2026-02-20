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
  isCitizenKz: boolean;
  digitalSignature: string | null;
  role: string | null;
  autoClass: string | null;
  canExitZone: boolean;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  isDocumentsUploaded: boolean;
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
