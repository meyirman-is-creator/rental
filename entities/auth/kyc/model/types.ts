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

/** Поля multipart для PATCH /api/v2/auth/upload_documents (kyc.py). */
export type KycUploadFormField =
  | "id_front"
  | "id_back"
  | "drivers_license"
  | "selfie_with_license"
  | "selfie"
  | "psych_neurology_certificate"
  | "pension_contributions_certificate";
