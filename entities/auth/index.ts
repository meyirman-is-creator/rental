const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

const authApi: typeof import("./api/auth-api") = USE_MOCK
  ? require("./api/auth-api.mock")
  : require("./api/auth-api");

export const sendCode = authApi.sendCode;
export const verifyCode = authApi.verifyCode;
export const refreshToken = authApi.refreshToken;
export const changeEmail = authApi.changeEmail;
export const verifyEmailChange = authApi.verifyEmailChange;
export const resendEmailCode = authApi.resendEmailCode;
export const getMe = authApi.getMe;
export const getMyApplication = authApi.getMyApplication;
export const getRegistrationInfo = authApi.getRegistrationInfo;
export const uploadDocuments = authApi.uploadDocuments;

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

export { FILE_KEY_TO_FIELD, FIELD_TO_FILE_KEY } from "./lib/photo-field-map";

export type {
  AuthTokens,
  OperationResult,
  User,
  Application,
  RegistrationInfo,
  DocumentUploadInput,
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
