import { RegistrationStep, type RegistrationPhase } from "./registration-step";
import type { RegistrationContext } from "./registration-context";

export interface RegistrationStepConfig {
  step: RegistrationStep;
  slug: string;
  labelKey: string;
  phase: RegistrationPhase;
  isApplicable: (ctx: RegistrationContext) => boolean;
}

export const REGISTRATION_PIPELINE: RegistrationStepConfig[] = [
  {
    step: RegistrationStep.ENTER_PHONE,
    slug: "enter-phone",
    labelKey: "registration.steps.enterPhone",
    phase: "auth",
    isApplicable: () => true,
  },
  {
    step: RegistrationStep.VERIFY_PHONE,
    slug: "verify-phone",
    labelKey: "registration.steps.verifyPhone",
    phase: "auth",
    isApplicable: () => true,
  },
  {
    step: RegistrationStep.ENTER_EMAIL,
    slug: "set-email",
    labelKey: "registration.steps.enterEmail",
    phase: "verification",
    isApplicable: () => true,
  },
  {
    step: RegistrationStep.VERIFY_EMAIL,
    slug: "verify-email",
    labelKey: "registration.steps.verifyEmail",
    phase: "verification",
    isApplicable: () => true,
  },
  {
    step: RegistrationStep.SIGN_CONTRACTS,
    slug: "finish",
    labelKey: "registration.steps.signContracts",
    phase: "verification",
    isApplicable: () => true,
  },
  {
    step: RegistrationStep.CHOOSE_CITIZENSHIP,
    slug: "choose-citizenship",
    labelKey: "registration.steps.chooseCitizenship",
    phase: "documents",
    isApplicable: () => true,
  },
  {
    step: RegistrationStep.PERSONAL_INFO,
    slug: "informations",
    labelKey: "registration.steps.personalInfo",
    phase: "documents",
    isApplicable: () => true,
  },
  {
    step: RegistrationStep.UPLOAD_PHOTOS,
    slug: "photos",
    labelKey: "registration.steps.uploadPhotos",
    phase: "documents",
    isApplicable: () => true,
  },
  {
    step: RegistrationStep.UPLOAD_CERTIFICATES,
    slug: "certificates",
    labelKey: "registration.steps.uploadCertificates",
    phase: "documents",
    isApplicable: (ctx) => ctx.isCitizenKz === true,
  },
  {
    step: RegistrationStep.AWAITING_MODERATION,
    slug: "awaiting-moderation",
    labelKey: "registration.steps.awaitingModeration",
    phase: "review",
    isApplicable: () => true,
  },
];
