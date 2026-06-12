/** Matches bff identity.py User */
export interface User {
  id: string;
  shortId: string | null;
  phone: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  middleName: string | null;
  birthDate: string | null;
  locale: string | null;
  iin: string | null;
  passportNumber: string | null;
  driversLicenseExpiry: string | null;
  isCitizenKz: boolean | null;
  digitalSignature: string | null;
  role: string | null;
  autoClass: string | null;
  canExitZone: boolean;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  isDocumentsUploaded: boolean;
  isCertificatesUploaded: boolean;
  isActive: boolean;
  isBlocked: boolean;
  emailStatus: string | null;
  bounceCount: number;
  lastBounceAt: string | null;
  selfieUrl: string | null;
  documentFrontUrl: string | null;
  documentBackUrl: string | null;
  rating: number | null;
  lastActivityAt: string | null;
  adminComment: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  userAgreementSigned: boolean;
  consentSigned: boolean;
  mainContractSigned: boolean;
  /** Подтверждение ознакомления с договором (из sign_contracts.contract_read.confirmed или legacy is_contract_read). */
  contractReadConfirmed: boolean;
  /** UUID пользователя из бэка, если не все договоры подписаны (sign_contracts.user_uid). */
  signContractUserUid: string | null;
  isInformationsFilled: boolean | null;
  isContractsSigned: boolean | null;
  isPhotosUploaded: boolean | null;
  /** GET /api/v2/auth/user/me — балансы (тенге). */
  walletBalance: number;
  bonusBalance: number;
  effectiveBalance: number;
  ownedCarsCount: number;
  completedTripsCount: number;
  unreadNotificationsCount: number;
  /** Активные гаранты, где пользователь — клиент. */
  guarantorsForMeCount: number;
  /** Активные гаранты, где пользователь — гарант для других. */
  clientsIGuaranteeCount: number;
  /** Отправленные пользователем заявки на гаранта в статусе PENDING. */
  pendingGuarantorRequestsCount: number;
  /** Входящие заявки на гаранта в статусе PENDING — где этого пользователя просят стать гарантом. */
  incomingGuarantorRequestsCount: number;
  /** Заявка отклонена (финансист или МВД). */
  applicationRejected: boolean;
  /** Статус заявки: APPROVED — оба одобрены, REJECTED — есть отклонение, PENDING — ещё на рассмотрении, null — заявки нет. */
  applicationStatus: "APPROVED" | "REJECTED" | "PENDING" | null;
  /** Последняя транзакция кошелька (для виджета баланса в меню). */
  lastTransaction: UserLastTransaction | null;
  /** ISO-время окончания последней завершённой аренды. */
  lastTripEndAt: string | null;
  /** Краткая сводка по последней завершённой аренде. */
  lastTrip: UserLastTrip | null;
  /** Число завершённых осмотров текущего пользователя как механика. */
  completedInspectionsCount: number;
  /** ISO-время окончания последнего осмотра механика. */
  lastInspectionEndAt: string | null;
  /** Краткая сводка по последнему осмотру механика. */
  lastInspection: UserLastInspection | null;
  /** Последнее сообщение в чате пользователя (из azv-ai-agent). */
  lastChatMessage: UserLastChatMessage | null;
  /**
   * «Сырой» снимок заявки из `/api/v2/auth/user/me.application` — нужен
   * `UserStatusBanner`'у: даёт раздельные `financierStatus` / `mvdStatus`
   * и причину отказа, которых нет в агрегатах `applicationStatus` и
   * `applicationRejected` выше.
   */
  application: UserApplicationSnapshot | null;
}

export type ApplicationStageStatus = "pending" | "approved" | "rejected";

export interface UserApplicationSnapshot {
  financierStatus: ApplicationStageStatus | null;
  mvdStatus: ApplicationStageStatus | null;
  financierApprovedAt: string | null;
  financierRejectedAt: string | null;
  mvdApprovedAt: string | null;
  mvdRejectedAt: string | null;
  reason: string | null;
}

export interface UserLastChatMessage {
  chatId: string | null;
  id: string | null;
  body: string | null;
  sender: "user" | "ai_assistant" | "manager" | null;
  senderName: string | null;
  fromMe: boolean;
  hasImage: boolean;
  hasVoice: boolean;
  sentAt: string | null;
  /** Сколько сообщений от AI/менеджера юзер ещё не прочитал в этом чате. */
  unreadCount: number;
}

export interface UserLastTransaction {
  id: string;
  amount: number;
  direction: "credit" | "debit";
  transactionType: string;
  description: string | null;
  createdAt: string | null;
}

export interface UserLastTrip {
  id: string;
  endTime: string | null;
  startTime: string | null;
  totalPrice: number | null;
}

export type UserLastInspectionStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface UserLastInspection {
  id: string;
  status: UserLastInspectionStatus;
  startedAt: string | null;
  finishedAt: string | null;
  carName: string | null;
  carPlateNumber: string | null;
}

/** Matches bff identity.py Application */
export interface Application {
  id: string;
  userId: string;
  status: string;
  financierStatus: string | null;
  mvdStatus: string | null;
  rejectionReason: string | null;
  selfieWithLicenseUrl: string | null;
  driversLicenseUrl: string | null;
  idCardExpiry: string | null;
  iin: string | null;
  psychNeurologyCertificateUrl: string | null;
  narcologyCertificateUrl: string | null;
  pensionContributionsCertificateUrl: string | null;
  financierReviewedBy: string | null;
  financierReviewedAt: string | null;
  mvdReviewedBy: string | null;
  mvdReviewedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

/** Matches bff identity.py RegistrationInfo */
export interface RegistrationInfo {
  stage: string;
  isPhoneVerified: boolean;
  isNameFilled: boolean;
  isDocumentsUploaded: boolean;
  isEmailVerified: boolean;
  hasSelfie: boolean;
  hasApplication: boolean;
  applicationStatus: string | null;
  role: string;
  nextStep: string;
}

/** Результат getMeWithServerTime: профиль + смещение времени по заголовку Date. */
export interface GetMeWithServerTimeResult {
  user: User;
  serverTimeOffsetMs: number;
}
