export enum RegistrationStep {
  ENTER_PHONE = "enter_phone",
  VERIFY_PHONE = "verify_phone",
  ENTER_EMAIL = "enter_email",
  VERIFY_EMAIL = "verify_email",
  SIGN_CONTRACTS = "sign_contracts",
  CHOOSE_CITIZENSHIP = "choose_citizenship",
  PERSONAL_INFO = "personal_info",
  UPLOAD_PHOTOS = "upload_photos",
  UPLOAD_CERTIFICATES = "upload_certificates",
  AWAITING_MODERATION = "awaiting_moderation",
}

export type RegistrationPhase = "auth" | "verification" | "documents" | "review";
