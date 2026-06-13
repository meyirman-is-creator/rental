export { uploadDocuments } from "./api/upload-documents";
export { patchUploadDocumentFiles } from "./api/patch-upload-document-files";
export {
  claimDocumentsBonus,
  claimDocumentsBonusSilent,
} from "./api/claim-documents-bonus";
export type {
  ClaimDocumentsBonusResponse,
  ClaimDocumentsBonusReason,
} from "./api/claim-documents-bonus";

export {
  FILE_KEY_TO_FIELD,
  FIELD_TO_FILE_KEY,
  FILE_KEY_TO_API_FORM,
} from "./lib/photo-field-map";

export type { DocumentUploadInput, KycUploadFormField } from "./model/types";
