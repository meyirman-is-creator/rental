import { RegistrationStep } from "./registration-step";
import type { User } from "../../me/model/types";

type CompletionChecker = (user: User) => boolean;

const STEP_COMPLETION_MAP: Record<RegistrationStep, CompletionChecker> = {
  [RegistrationStep.ENTER_PHONE]: (u) => u.isPhoneVerified,
  [RegistrationStep.VERIFY_PHONE]: (u) => u.isPhoneVerified,
  [RegistrationStep.SIGN_CONTRACTS]: (u) => u.isContractsSigned === true,
  [RegistrationStep.CHOOSE_CITIZENSHIP]: (u) =>
    u.isCitizenKz !== null && u.isCitizenKz !== undefined,
  [RegistrationStep.PERSONAL_INFO]: (u) => u.isInformationsFilled === true,
  [RegistrationStep.UPLOAD_PHOTOS]: (u) => u.isPhotosUploaded === true,
  [RegistrationStep.REVIEW_DOCUMENTS]: () => false,
};

export function isStepCompleted(step: RegistrationStep, user: User): boolean {
  return STEP_COMPLETION_MAP[step](user);
}
