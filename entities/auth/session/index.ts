export {
  authFetch,
  authGetJson,
  authPostJson,
  authPostEmpty,
  authPatchFormData,
  postRefreshToken,
} from "./api/auth-http";
export type { RefreshTokenResponseSnake } from "./api/auth-http";

export { sendLoginSms, sendRegistrationSms } from "./api/send-sms";
export { verifyCode, refreshToken } from "./api/verify-code";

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
  ACCESS_TOKEN_KEY,
  REFRESH_TOKEN_KEY,
  ME_CACHE_KEY,
} from "./lib/token";
export type { MeCacheData } from "./lib/token";

export { doRefresh } from "./lib/refresh";
export { tryGetGeoForVerify } from "./lib/verify-geo";

export { default as authReducer } from "./model/auth.slice";
export {
  fetchMe,
  setUser,
  clearUser,
  setUnreadNotifications,
  setUnreadChat,
  applyIncomingChatMessage,
} from "./model/auth.slice";
export { meCacheSyncMiddleware } from "./model/me-cache-sync";
export {
  selectUser,
  selectAuthStatus,
  selectIsAuthenticated,
  selectServerTimeOffsetMs,
} from "./model/auth.selectors";

export type {
  AuthTokens,
  OperationResult,
  RegistrationSendSmsOptions,
  VerifyCodeOptions,
} from "./model/types";
