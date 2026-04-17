export {
  sendLoginSms,
  sendRegistrationSms,
  verifyCode,
  refreshToken,
  getMe,
  getMyApplication,
  getRegistrationInfo,
  uploadDocuments,
  patchUploadDocumentFiles,
  changeEmail,
} from "./api/auth-api";

export type { KycUploadFormField } from "./api/auth-api";

export {
  saveTokens,
  getAccessToken,
  getRefreshToken,
  clearTokens,
  isAuthenticated,
  saveMeCache,
  clearMeCache,
  getMeCache,
  updateMeCachePartial,
} from "./lib/token";

export { doRefresh } from "./lib/refresh";

export { default as authReducer } from "./model/authSlice";
export { fetchMe, setUser, clearUser } from "./model/authSlice";
export {
  selectUser,
  selectAuthStatus,
  selectIsAuthenticated,
  selectServerTimeOffsetMs,
} from "./model/selectors";

export {
  FILE_KEY_TO_FIELD,
  FIELD_TO_FILE_KEY,
  FILE_KEY_TO_API_FORM,
} from "./lib/photo-field-map";

export type {
  AuthTokens,
  OperationResult,
  User,
  Application,
  RegistrationInfo,
  DocumentUploadInput,
  RegistrationSendSmsOptions,
  VerifyCodeOptions,
  GetMeWithServerTimeResult,
} from "./model/types";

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
