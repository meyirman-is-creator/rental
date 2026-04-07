export type DocumentMode = "electronic" | "photo";

export interface StepConfig {
  type: "document" | "selfie" | "pdf";
  fileKey: string;
  templateImage?: string;
  titleKey: string;
  descriptionKey: string;
  buttonTextKey: string;
  stencilType?: "selfie" | "selfieWithDocument";
}

/** КЗ — фото физических документов: селфи → лицевая УЛ → оборот УЛ → ВУ */
export const KZ_PHOTO_STEPS: StepConfig[] = [
  { type: "selfie", fileKey: "selfie", stencilType: "selfie", titleKey: "rkStep5Title", descriptionKey: "rkStep5Desc", buttonTextKey: "takeSelfie" },
  { type: "document", fileKey: "id_front", templateImage: "/upload-document/id.png", titleKey: "rkStep1Title", descriptionKey: "rkStep1Desc", buttonTextKey: "takePhoto" },
  { type: "document", fileKey: "id_back", templateImage: "/upload-document/id-back.png", titleKey: "rkStep2Title", descriptionKey: "rkStep2Desc", buttonTextKey: "takePhoto" },
  { type: "document", fileKey: "drivers_license", templateImage: "/upload-document/car-id.png", titleKey: "rkStep3Title", descriptionKey: "rkStep3Desc", buttonTextKey: "takePhoto" },
];

/** КЗ — электронные PDF: селфи → УЛ PDF → ВУ PDF */
export const KZ_ELECTRONIC_STEPS: StepConfig[] = [
  { type: "selfie", fileKey: "selfie", stencilType: "selfie", titleKey: "rkStep5Title", descriptionKey: "rkStep5Desc", buttonTextKey: "takeSelfie" },
  { type: "pdf", fileKey: "id_front", titleKey: "rkElectronicIdTitle", descriptionKey: "rkElectronicIdDesc", buttonTextKey: "uploadPdf" },
  { type: "pdf", fileKey: "drivers_license", titleKey: "rkElectronicDlTitle", descriptionKey: "rkElectronicDlDesc", buttonTextKey: "uploadPdf" },
];

/** Иностранцы: селфи → паспорт → ВУ */
export const FOREIGN_STEPS: StepConfig[] = [
  { type: "selfie", fileKey: "selfie", stencilType: "selfie", titleKey: "foreignStep5Title", descriptionKey: "foreignStep5Desc", buttonTextKey: "takeSelfie" },
  { type: "document", fileKey: "passport", templateImage: "/upload-document/passport-template.svg", titleKey: "foreignStep1Title", descriptionKey: "foreignStep1Desc", buttonTextKey: "takePhoto" },
  { type: "document", fileKey: "drivers_license", templateImage: "/upload-document/car-id.png", titleKey: "foreignStep3Title", descriptionKey: "foreignStep3Desc", buttonTextKey: "takePhoto" },
];

export function getStepsForCitizenship(isCitizen: boolean, mode: DocumentMode | null): StepConfig[] {
  if (!isCitizen) return FOREIGN_STEPS;
  if (mode === null) return [];
  return mode === "electronic" ? KZ_ELECTRONIC_STEPS : KZ_PHOTO_STEPS;
}
