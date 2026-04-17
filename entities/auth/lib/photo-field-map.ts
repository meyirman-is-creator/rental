import type { DocumentUploadInput } from "@/entities/auth/model/types";

type UrlField = Extract<
  keyof DocumentUploadInput,
  | "documentFrontUrl"
  | "documentBackUrl"
  | "driversLicenseUrl"
  | "selfieWithLicenseUrl"
  | "selfieUrl"
>;

export const FILE_KEY_TO_FIELD: Record<string, UrlField> = {
  id_front: "documentFrontUrl",
  id_back: "documentBackUrl",
  drivers_license: "driversLicenseUrl",
  selfie_with_license: "selfieWithLicenseUrl",
  selfie: "selfieUrl",
  passport: "documentFrontUrl",
};

export const FIELD_TO_FILE_KEY: Record<UrlField, string[]> = {
  documentFrontUrl: ["id_front", "passport"],
  documentBackUrl: ["id_back"],
  driversLicenseUrl: ["drivers_license"],
  selfieWithLicenseUrl: ["selfie_with_license"],
  selfieUrl: ["selfie"],
};

/** Имена multipart-полей для PATCH /api/v2/auth/upload_documents (совпадают с бэкендом). */
export const FILE_KEY_TO_API_FORM: Record<string, string> = {
  id_front: "id_front",
  id_back: "id_back",
  drivers_license: "drivers_license",
  selfie_with_license: "selfie_with_license",
  selfie: "selfie",
  passport: "id_front",
};
