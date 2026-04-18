export { RegistrationStep } from "./model/registration-step";
export type { RegistrationPhase } from "./model/registration-step";
export type { RegistrationContext } from "./model/registration-context";
export {
  REGISTRATION_PIPELINE,
  type RegistrationStepConfig,
} from "./model/registration-pipeline";
export { isStepCompleted } from "./model/step-completion";
export {
  resolveApplicableSteps,
  getNextStep,
  getPrevStep,
  getStepIndex,
  getTotalSteps,
  getProgressPercent,
  getStepBySlug,
  getFirstIncompleteStep,
  deriveContext,
  getRedirectAfterLogin,
  getStepRoute,
} from "./lib/pipeline-resolver";
