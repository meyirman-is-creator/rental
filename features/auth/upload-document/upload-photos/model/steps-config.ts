export interface StepConfig {
  type: "document" | "selfie";
  fileKey: string;
  templateImage?: string;
  titleKey: string;
  descriptionKey: string;
  buttonTextKey: string;
  stencilType?: "selfie" | "selfieWithDocument";
}

export const KZ_STEPS: StepConfig[] = [
  { type: "document", fileKey: "id_front", templateImage: "/upload-document/id.png", titleKey: "rkStep1Title", descriptionKey: "rkStep1Desc", buttonTextKey: "takePhoto" },
  { type: "document", fileKey: "id_back", templateImage: "/upload-document/id-back.png", titleKey: "rkStep2Title", descriptionKey: "rkStep2Desc", buttonTextKey: "takePhoto" },
  { type: "document", fileKey: "drivers_license", templateImage: "/upload-document/car-id.png", titleKey: "rkStep3Title", descriptionKey: "rkStep3Desc", buttonTextKey: "takePhoto" },
  { type: "selfie", fileKey: "selfie_with_license", stencilType: "selfieWithDocument", titleKey: "rkStep4Title", descriptionKey: "rkStep4Desc", buttonTextKey: "takeSelfie" },
  { type: "selfie", fileKey: "selfie", stencilType: "selfie", titleKey: "rkStep5Title", descriptionKey: "rkStep5Desc", buttonTextKey: "takeSelfie" },
];

export const FOREIGN_STEPS: StepConfig[] = [
  { type: "document", fileKey: "passport", templateImage: "/upload-document/passport-template.svg", titleKey: "foreignStep1Title", descriptionKey: "foreignStep1Desc", buttonTextKey: "takePhoto" },
  { type: "selfie", fileKey: "selfie_with_passport", stencilType: "selfieWithDocument", titleKey: "foreignStep2Title", descriptionKey: "foreignStep2Desc", buttonTextKey: "takeSelfie" },
  { type: "document", fileKey: "drivers_license", templateImage: "/upload-document/car-id.png", titleKey: "foreignStep3Title", descriptionKey: "foreignStep3Desc", buttonTextKey: "takePhoto" },
  { type: "selfie", fileKey: "selfie_with_license", stencilType: "selfieWithDocument", titleKey: "foreignStep4Title", descriptionKey: "foreignStep4Desc", buttonTextKey: "takeSelfie" },
  { type: "selfie", fileKey: "selfie", stencilType: "selfie", titleKey: "foreignStep5Title", descriptionKey: "foreignStep5Desc", buttonTextKey: "takeSelfie" },
];

export function getStepsForCitizenship(isCitizen: boolean): StepConfig[] {
  return isCitizen ? KZ_STEPS : FOREIGN_STEPS;
}
