export enum RegistrationStep {
  ENTER_PHONE = "enter_phone",
  VERIFY_PHONE = "verify_phone",
  SIGN_CONTRACTS = "sign_contracts",
  CHOOSE_CITIZENSHIP = "choose_citizenship",
  PERSONAL_INFO = "personal_info",
  UPLOAD_PHOTOS = "upload_photos",
  /** Превью загруженных документов перед ожиданием модерации */
  REVIEW_DOCUMENTS = "review_documents",
}

export type RegistrationPhase = "auth" | "verification" | "documents" | "review";
