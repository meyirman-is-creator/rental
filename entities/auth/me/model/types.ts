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
  /**
   * Полностью подписанные гаранты со стороны клиента (оба гарантовских договора).
   * Связи на стадии «гарант принял заявку, но не подписал» сюда не входят —
   * для них есть `guarantor.hasAcceptedRelationship`.
   */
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
  /**
   * Текущий активный осмотр механика (PENDING/IN_PROGRESS). null, если
   * активного нет или пользователь не механик. Источник правды для
   * middleware-редиректа на /mechanic/inspection/{id} — отдельно от
   * lastInspection, который может быть и COMPLETED/CANCELLED.
   */
  activeInspection: UserLastInspection | null;
  /**
   * Текущая активная аренда клиента (RESERVED / IN_USE / DELIVERING /
   * SCHEDULED — любая, у которой `end_time` ещё не выставлен).
   * null — если ничего не арендовано или пользователь — механик/админ.
   * Используется `ClientBottomNav`, чтобы заменить первую вкладку
   * (карта) на круглый аватар активной аренды + ссылку
   * `/client/rent/{id}` — симметрично `activeInspection` для механика.
   */
  activeRental: UserActiveRental | null;
  /** Последнее сообщение в чате пользователя (из azv-ai-agent). */
  lastChatMessage: UserLastChatMessage | null;
  /**
   * «Сырой» снимок заявки из `/api/v2/auth/user/me.application` — нужен
   * `UserStatusBanner`'у: даёт раздельные `financierStatus` / `mvdStatus`
   * и причину отказа, которых нет в агрегатах `applicationStatus` и
   * `applicationRejected` выше.
   */
  application: UserApplicationSnapshot | null;
  /**
   * Сводка по гарантам со стороны клиента — нужна status-banner'у, чтобы
   * различить промежуточные стадии: гарант принял заявку, но не подписал /
   * подписал один из двух / оба подписаны.
   */
  guarantor: UserGuarantorSummary;
  /**
   * Состояние бонуса «10 000 ₸ за загрузку документов» — нужно экрану
   * /auth/upload-document/finish и middleware'у, чтобы не зацикливать
   * пользователя без транзакций на бонус-экране после истечения окна.
   */
  earlyDocsBonus: UserEarlyDocsBonus;
}

export interface UserGuarantorContractSummary {
  guarantorRelationshipId: string | null;
  guarantorContractSigned: boolean;
  mainContractSigned: boolean;
  fullySigned: boolean;
}

export interface UserGuarantorSummary {
  hasAcceptedRelationship: boolean;
  fullySignedCount: number;
  contract: UserGuarantorContractSummary;
}

export interface UserEarlyDocsBonus {
  /** Бонус уже зачислен (EARLY_DOCS_BONUS или legacy SUPPORT_BONUS). */
  granted: boolean;
  /** Прошло больше `windowHours` с момента регистрации — выдать уже нельзя. */
  windowExpired: boolean;
  /** Сумма бонуса (тенге). */
  amount: number;
  /** Окно с момента регистрации, в которое доступна выдача. */
  windowHours: number;
  /** Срок жизни бонуса после выдачи. */
  ttlHours: number;
}

export type ApplicationStageStatus = "pending" | "approved" | "rejected";

/**
 * Документ, по которому финансист может выставить причину отклонения.
 * Совпадает с бэковым `KycDocumentField` (app/models/document_rejection_model.py).
 * Сертификаты (psych_neurology/pension_contributions) сюда не входят.
 */
export type KycDocumentField =
  | "id_front"
  | "id_back"
  | "drivers_license"
  | "selfie"
  | "selfie_with_license";

/**
 * Код причины отклонения документа. Совпадает с бэковым `DocumentRejectionReason`.
 * Для `OTHER` бэк ожидает `comment` со свободным текстом.
 */
export type DocumentRejectionReasonCode =
  | "BLURRY"
  | "EXPIRED"
  | "WRONG_DOCUMENT"
  | "UNREADABLE"
  | "DATA_MISMATCH"
  | "INCOMPLETE"
  | "GLARE"
  | "OTHER";

/**
 * Одна причина отклонения per-document. Приходит из
 * `GET /api/v2/auth/user/me.application.document_rejections[]`.
 * Единственный источник правды «этот документ ещё нужно перезалить».
 */
export interface ApplicationDocumentRejection {
  document: KycDocumentField;
  reasonCode: DocumentRejectionReasonCode;
  comment: string | null;
  createdAt: string | null;
}

export interface UserApplicationSnapshot {
  financierStatus: ApplicationStageStatus | null;
  mvdStatus: ApplicationStageStatus | null;
  financierApprovedAt: string | null;
  financierRejectedAt: string | null;
  mvdApprovedAt: string | null;
  mvdRejectedAt: string | null;
  reason: string | null;
  /**
   * Per-document причины отклонения. Пустой массив = отклонений нет.
   * Наполняется только для v2 (`/api/v2/auth/user/me`); в legacy-ручке
   * поле не приходит, приложение маппит его в пустой массив.
   */
  documentRejections: ApplicationDocumentRejection[];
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

// Канон публичного статуса осмотра — общий для всего V2 (см.
// `inspection_public_status` на бэке). До v3 user_me отдавал
// `IN_PROGRESS`, теперь — `IN_USE`.
export type UserLastInspectionStatus =
  | "PENDING"
  | "IN_USE"
  | "COMPLETED"
  | "CANCELLED";

export interface UserLastInspection {
  id: string;
  status: UserLastInspectionStatus;
  startedAt: string | null;
  finishedAt: string | null;
  carName: string | null;
  carPlateNumber: string | null;
  /**
   * URL первого фото машины (front_1 после sort_car_photos на бэке).
   * Используется как аватар в bottom-nav и виджете «Осмотры». null —
   * у машины нет фото, фронт показывает фоллбэк-иконку.
   */
  carPhotoUrl: string | null;
}

export type UserActiveRentalStatus =
  | "RESERVED"
  | "IN_USE"
  | "DELIVERING"
  | "DELIVERING_IN_PROGRESS"
  | "DELIVERY_RESERVED"
  | "SCHEDULED";

/** Активная аренда клиента — зеркало `UserLastInspection`, но для rent v2. */
export interface UserActiveRental {
  id: string;
  status: UserActiveRentalStatus;
  startedAt: string | null;
  carName: string | null;
  carPlateNumber: string | null;
  carPhotoUrl: string | null;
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
