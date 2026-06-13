export { getMe, getMeWithServerTime } from "./api/get-me";
export { getMyApplication } from "./api/get-application";
export { getRegistrationInfo } from "./api/get-registration-info";
export {
  changeEmail,
  verifyEmailChange,
  resendEmailCode,
} from "./api/change-email";

export {
  mapUserMePayload,
  mapUserMeToApplication,
  mapUserMeToRegistrationInfo,
  mapUserMeToMiddlewareMe,
} from "./lib/map-user-me";

export {
  hasAnyGuarantor,
  hasAcceptedGuarantorRelationship,
  isMvdApproved,
  isMvdPending,
  hasGuarantorButMvdPending,
  hasActiveAccess,
} from "./lib/user-access";

export {
  connectUserStatusSocket,
  type UserStatusSocketHandle,
  type UserStatusSocketHandlers,
} from "./api/connect-user-status-socket";

export type {
  User,
  Application,
  ApplicationStageStatus,
  UserApplicationSnapshot,
  UserEarlyDocsBonus,
  UserGuarantorSummary,
  UserGuarantorContractSummary,
  RegistrationInfo,
  GetMeWithServerTimeResult,
  UserLastInspection,
  UserLastInspectionStatus,
  UserLastTransaction,
  UserLastTrip,
  UserLastChatMessage,
} from "./model/types";
