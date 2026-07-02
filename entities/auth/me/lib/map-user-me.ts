import type {
  Application,
  ApplicationDocumentRejection,
  ApplicationStageStatus,
  DocumentRejectionReasonCode,
  KycDocumentField,
  RegistrationInfo,
  User,
  UserApplicationSnapshot,
  UserEarlyDocsBonus,
  UserGuarantorSummary,
  UserLastChatMessage,
  UserLastInspection,
  UserLastInspectionStatus,
  UserActiveRental,
  UserActiveRentalStatus,
  UserLastTransaction,
  UserLastTrip,
} from "../model/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

function str(v: unknown): string | null {
  if (v == null) return null;
  if (typeof v === "string") return v;
  return String(v);
}

function bool(v: unknown): boolean | null {
  if (v == null) return null;
  if (typeof v === "boolean") return v;
  return null;
}

function num(v: unknown, fallback = 0): number {
  if (v == null) return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function applicationRejectedFromRaw(raw: Record<string, any>): boolean {
  const app = raw.application ?? {};
  const fin = String(app.financier_status ?? "").toUpperCase();
  const mvd = String(app.mvd_status ?? "").toUpperCase();
  return fin === "REJECTED" || mvd === "REJECTED";
}

function applicationStatusFromRaw(
  raw: Record<string, any>,
): "APPROVED" | "REJECTED" | "PENDING" | null {
  const app = raw.application;
  if (app == null || typeof app !== "object") return null;
  const fin = String(app.financier_status ?? "").toUpperCase();
  const mvd = String(app.mvd_status ?? "").toUpperCase();
  if (fin === "REJECTED" || mvd === "REJECTED") return "REJECTED";
  if (fin === "APPROVED" && mvd === "APPROVED") return "APPROVED";
  if (fin || mvd) return "PENDING";
  return null;
}

/** Разбор sign_contracts (v2) или плоских полей legacy. */
function resolveSignContracts(raw: Record<string, any>): {
  userAgreementSigned: boolean;
  consentSigned: boolean;
  mainContractSigned: boolean;
  contractReadConfirmed: boolean;
  isContractsSigned: boolean;
  signContractUserUid: string | null;
} {
  const sc = raw.sign_contracts;
  if (sc != null && typeof sc === "object") {
    return {
      userAgreementSigned: Boolean(sc.user_agreement?.signed),
      consentSigned: Boolean(sc.consent_to_data_processing?.signed),
      mainContractSigned: Boolean(sc.main_contract?.signed),
      contractReadConfirmed: Boolean(sc.contract_read?.confirmed),
      isContractsSigned: Boolean(sc.all_signed),
      signContractUserUid:
        sc.user_uid != null && sc.user_uid !== "" ? String(sc.user_uid) : null,
    };
  }
  const userAgreementSigned = Boolean(raw.is_user_agreement);
  const consentSigned = Boolean(raw.is_consent_to_data_processing);
  const mainContractSigned = Boolean(raw.main_contract_signed);
  const contractReadConfirmed = Boolean(raw.is_contract_read);
  return {
    userAgreementSigned,
    consentSigned,
    mainContractSigned,
    contractReadConfirmed,
    isContractsSigned:
      userAgreementSigned &&
      consentSigned &&
      mainContractSigned &&
      contractReadConfirmed,
    signContractUserUid: null,
  };
}

/** GET /api/v2/auth/user/me (или legacy /auth/user/me) — snake_case JSON профиля. */
export function mapUserMePayload(raw: Record<string, any>): User {
  const docs = raw.documents ?? {};

  const autoClassRaw = raw.auto_class;
  const autoClass =
    autoClassRaw == null
      ? null
      : Array.isArray(autoClassRaw)
        ? JSON.stringify(autoClassRaw)
        : String(autoClassRaw);

  const idCard = docs.id_card ?? {};
  const dl = docs.drivers_license ?? {};
  const contracts = resolveSignContracts(raw);

  return {
    id: str(raw.id) ?? "",
    shortId: str(raw.id),
    phone: str(raw.phone_number),
    email: str(raw.email),
    firstName: str(raw.first_name),
    lastName: str(raw.last_name),
    middleName: str(raw.middle_name),
    birthDate: str(raw.birth_date),
    locale: str(raw.locale),
    iin: str(raw.iin),
    passportNumber: str(raw.passport_number),
    driversLicenseExpiry: str(dl.expiry),
    isCitizenKz: bool(raw.is_citizen_kz),
    digitalSignature: str(raw.digital_signature),
    role: str(raw.role),
    autoClass,
    canExitZone:
      typeof raw.can_exit_zone === "boolean" ? raw.can_exit_zone : true,
    isPhoneVerified: true,
    isEmailVerified: Boolean(raw.is_verified_email),
    isDocumentsUploaded: Boolean(docs.documents_verified),
    isCertificatesUploaded: Boolean(
      docs.psych_neurology_certificate_url && docs.pension_contributions_certificate_url,
    ),
    isActive: true,
    isBlocked: false,
    emailStatus: null,
    bounceCount: 0,
    lastBounceAt: null,
    selfieUrl: str(docs.selfie_url),
    documentFrontUrl: str(idCard.front_url),
    documentBackUrl: str(idCard.back_url),
    rating:
      raw.rating != null && Number.isFinite(Number(raw.rating))
        ? Number(raw.rating)
        : null,
    lastActivityAt: null,
    adminComment: str(raw.admin_comment),
    createdAt: str(raw.created_at),
    updatedAt: null,
    userAgreementSigned: contracts.userAgreementSigned,
    consentSigned: contracts.consentSigned,
    mainContractSigned: contracts.mainContractSigned,
    contractReadConfirmed: contracts.contractReadConfirmed,
    signContractUserUid: contracts.signContractUserUid,
    isInformationsFilled: inferInformationsFilled(raw),
    isContractsSigned: contracts.isContractsSigned,
    isPhotosUploaded: inferPhotosUploaded(docs),
    walletBalance: num(raw.wallet_balance, 0),
    bonusBalance: num(raw.bonus_balance, 0),
    effectiveBalance: num(raw.effective_balance, 0),
    ownedCarsCount: Math.max(0, Math.floor(num(raw.owned_cars_count, 0))),
    completedTripsCount: Math.max(
      0,
      Math.floor(num(raw.completed_trips_count, 0)),
    ),
    unreadNotificationsCount: Math.max(
      0,
      Math.floor(num(raw.unread_notifications_count, 0)),
    ),
    guarantorsForMeCount: Math.max(
      0,
      Math.floor(num(raw.guarantors_for_me_count, 0)),
    ),
    clientsIGuaranteeCount: Math.max(
      0,
      Math.floor(num(raw.clients_i_guarantee_count, 0)),
    ),
    pendingGuarantorRequestsCount: Math.max(
      0,
      Math.floor(num(raw.pending_guarantor_requests_count, 0)),
    ),
    incomingGuarantorRequestsCount: Math.max(
      0,
      Math.floor(num(raw.incoming_guarantor_requests_count, 0)),
    ),
    applicationRejected: applicationRejectedFromRaw(raw),
    applicationStatus: applicationStatusFromRaw(raw),
    lastTransaction: mapLastTransaction(raw.last_transaction),
    lastTripEndAt: str(raw.last_trip_end_at),
    lastTrip: mapLastTrip(raw.last_trip),
    completedInspectionsCount: Math.max(
      0,
      Math.floor(num(raw.completed_inspections_count, 0)),
    ),
    lastInspectionEndAt: str(raw.last_inspection_end_at),
    lastInspection: mapLastInspection(raw.last_inspection),
    activeInspection: mapLastInspection(raw.active_inspection),
    activeRental: mapActiveRental(raw.active_rental),
    lastChatMessage: mapLastChatMessage(raw.last_chat_message),
    application: mapApplicationSnapshot(raw.application),
    guarantor: mapGuarantorSummary(raw.guarantor),
    earlyDocsBonus: mapEarlyDocsBonus(raw.early_docs_bonus),
  };
}

function mapEarlyDocsBonus(raw: unknown): UserEarlyDocsBonus {
  const empty: UserEarlyDocsBonus = {
    granted: false,
    windowExpired: false,
    amount: 0,
    windowHours: 0,
    ttlHours: 0,
  };
  if (raw == null || typeof raw !== "object") return empty;
  const r = raw as Record<string, any>;
  return {
    granted: Boolean(r.granted),
    windowExpired: Boolean(r.window_expired),
    amount: Math.max(0, Math.floor(num(r.amount, 0))),
    windowHours: Math.max(0, Math.floor(num(r.window_hours, 0))),
    ttlHours: Math.max(0, Math.floor(num(r.ttl_hours, 0))),
  };
}

function mapGuarantorSummary(raw: unknown): UserGuarantorSummary {
  const empty: UserGuarantorSummary = {
    hasAcceptedRelationship: false,
    fullySignedCount: 0,
    contract: {
      guarantorRelationshipId: null,
      guarantorContractSigned: false,
      mainContractSigned: false,
      fullySigned: false,
    },
  };
  if (raw == null || typeof raw !== "object") return empty;
  const r = raw as Record<string, any>;
  const rawContract =
    r.contract && typeof r.contract === "object"
      ? (r.contract as Record<string, any>)
      : {};
  return {
    hasAcceptedRelationship: Boolean(r.has_accepted_relationship),
    fullySignedCount: Math.max(0, Math.floor(num(r.fully_signed_count, 0))),
    contract: {
      guarantorRelationshipId: str(rawContract.guarantor_relationship_id),
      guarantorContractSigned: Boolean(rawContract.guarantor_contract_signed),
      mainContractSigned: Boolean(rawContract.main_contract_signed),
      fullySigned: Boolean(rawContract.fully_signed),
    },
  };
}

function normalizeStage(v: unknown): ApplicationStageStatus | null {
  const s = (typeof v === "string" ? v : "").toLowerCase();
  return s === "pending" || s === "approved" || s === "rejected" ? s : null;
}

const KYC_DOCUMENT_FIELDS: readonly KycDocumentField[] = [
  "id_front",
  "id_back",
  "drivers_license",
  "selfie",
  "selfie_with_license",
];

const REJECTION_REASON_CODES: readonly DocumentRejectionReasonCode[] = [
  "BLURRY",
  "EXPIRED",
  "WRONG_DOCUMENT",
  "UNREADABLE",
  "DATA_MISMATCH",
  "INCOMPLETE",
  "GLARE",
  "OTHER",
];

function mapDocumentRejection(raw: unknown): ApplicationDocumentRejection | null {
  if (raw == null || typeof raw !== "object") return null;
  const r = raw as Record<string, any>;
  const doc = typeof r.document === "string" ? r.document : null;
  const code = typeof r.reason_code === "string" ? r.reason_code : null;
  if (!doc || !KYC_DOCUMENT_FIELDS.includes(doc as KycDocumentField)) return null;
  if (!code || !REJECTION_REASON_CODES.includes(code as DocumentRejectionReasonCode)) return null;
  return {
    document: doc as KycDocumentField,
    reasonCode: code as DocumentRejectionReasonCode,
    comment: str(r.comment),
    createdAt: str(r.created_at),
  };
}

function mapApplicationSnapshot(raw: unknown): UserApplicationSnapshot | null {
  if (raw == null || typeof raw !== "object") return null;
  const r = raw as Record<string, any>;
  const rejectionsRaw = Array.isArray(r.document_rejections) ? r.document_rejections : [];
  const documentRejections = rejectionsRaw
    .map(mapDocumentRejection)
    .filter((v): v is ApplicationDocumentRejection => v != null);
  return {
    financierStatus: normalizeStage(r.financier_status),
    mvdStatus: normalizeStage(r.mvd_status),
    financierApprovedAt: str(r.financier_approved_at),
    financierRejectedAt: str(r.financier_rejected_at),
    mvdApprovedAt: str(r.mvd_approved_at),
    mvdRejectedAt: str(r.mvd_rejected_at),
    reason: str(r.reason),
    documentRejections,
  };
}

function mapLastChatMessage(raw: unknown): UserLastChatMessage | null {
  if (raw == null || typeof raw !== "object") return null;
  const r = raw as Record<string, any>;
  const senderRaw = str(r.sender);
  const sender: UserLastChatMessage["sender"] =
    senderRaw === "user" ||
    senderRaw === "ai_assistant" ||
    senderRaw === "manager"
      ? senderRaw
      : null;
  return {
    chatId: str(r.chat_id),
    id: str(r.id),
    body: str(r.body),
    sender,
    senderName: str(r.sender_name),
    fromMe: Boolean(r.from_me),
    hasImage: Boolean(r.has_image),
    hasVoice: Boolean(r.has_voice),
    sentAt: str(r.sent_at),
    unreadCount: Math.max(0, Math.floor(num(r.unread_count, 0))),
  };
}

function mapLastTransaction(raw: unknown): UserLastTransaction | null {
  if (raw == null || typeof raw !== "object") return null;
  const r = raw as Record<string, any>;
  const id = str(r.id);
  if (!id) return null;
  const direction = r.direction === "credit" ? "credit" : "debit";
  return {
    id,
    amount: num(r.amount, 0),
    direction,
    transactionType: str(r.transaction_type) ?? "",
    description: str(r.description),
    createdAt: str(r.created_at),
  };
}

function mapLastTrip(raw: unknown): UserLastTrip | null {
  if (raw == null || typeof raw !== "object") return null;
  const r = raw as Record<string, any>;
  const id = str(r.id);
  if (!id) return null;
  return {
    id,
    endTime: str(r.end_time),
    startTime: str(r.start_time),
    totalPrice:
      r.total_price != null && Number.isFinite(Number(r.total_price))
        ? Number(r.total_price)
        : null,
  };
}

// Маппинг `active_rental` из /user/me — симметрично mapLastInspection.
// Бэк отдаёт rental_status в lowercase (`reserved`/`in_use`/...),
// нормализуем в верхний регистр для совместимости с фронтовым enum.
function mapActiveRental(raw: unknown): UserActiveRental | null {
  if (raw == null || typeof raw !== "object") return null;
  const r = raw as Record<string, any>;
  const id = str(r.id);
  if (!id) return null;

  const statusRaw = String(r.rental_status ?? r.status ?? "").toUpperCase();
  const ALLOWED: UserActiveRentalStatus[] = [
    "RESERVED",
    "IN_USE",
    "DELIVERING",
    "DELIVERING_IN_PROGRESS",
    "DELIVERY_RESERVED",
    "SCHEDULED",
  ];
  const status: UserActiveRentalStatus =
    (ALLOWED as string[]).includes(statusRaw)
      ? (statusRaw as UserActiveRentalStatus)
      : "RESERVED";

  return {
    id,
    status,
    startedAt: str(r.started_at),
    carName: str(r.car_name),
    carPlateNumber: str(r.car_plate_number),
    carPhotoUrl: str(r.car_photo_url),
  };
}

function mapLastInspection(raw: unknown): UserLastInspection | null {
  if (raw == null || typeof raw !== "object") return null;
  const r = raw as Record<string, any>;
  const id = str(r.id);
  if (!id) return null;
  const statusRaw = String(r.status ?? "").toUpperCase();
  // Legacy-вход IN_PROGRESS/SERVICE сворачиваем в IN_USE — старые
  // ответы из кэша/прокси не сломают UI.
  let status: UserLastInspectionStatus = "PENDING";
  if (
    statusRaw === "IN_USE" ||
    statusRaw === "COMPLETED" ||
    statusRaw === "CANCELLED"
  ) {
    status = statusRaw as UserLastInspectionStatus;
  } else if (statusRaw === "IN_PROGRESS" || statusRaw === "SERVICE") {
    status = "IN_USE";
  }
  return {
    id,
    status,
    startedAt: str(r.started_at),
    finishedAt: str(r.finished_at),
    carName: str(r.car_name),
    carPlateNumber: str(r.car_plate_number),
    carPhotoUrl: str(r.car_photo_url),
  };
}

function inferInformationsFilled(raw: Record<string, any>): boolean | null {
  const hasNames = Boolean(str(raw.first_name) && str(raw.last_name));
  const hasBirth = Boolean(str(raw.birth_date));
  const hasId = Boolean(str(raw.iin) || str(raw.passport_number));
  return hasNames && hasBirth && hasId;
}

function inferPhotosUploaded(docs: Record<string, any>): boolean | null {
  const selfie = str(docs.selfie_url);
  const front = str(docs.id_card?.front_url);
  return Boolean(selfie && front);
}

export function mapUserMeToApplication(
  raw: Record<string, any>,
  userId: string,
): Application | null {
  const docs = raw.documents ?? {};
  const app = raw.application ?? {};

  const finRaw = str(app.financier_status);
  const mvdRaw = str(app.mvd_status);
  const fin = (finRaw ?? "").toUpperCase();
  const mvd = (mvdRaw ?? "").toUpperCase();
  let status = "PENDING";
  if (fin === "APPROVED" && mvd === "APPROVED") status = "APPROVED";
  else if (fin === "REJECTED" || mvd === "REJECTED") status = "REJECTED";

  return {
    id: userId,
    userId,
    status,
    financierStatus: finRaw,
    mvdStatus: mvdRaw,
    rejectionReason: str(app.reason),
    selfieWithLicenseUrl: str(docs.selfie_with_license_url),
    driversLicenseUrl: str(docs.drivers_license?.url),
    idCardExpiry: str(docs.id_card?.expiry),
    iin: str(raw.iin),
    psychNeurologyCertificateUrl: str(docs.psych_neurology_certificate_url),
    narcologyCertificateUrl: null,
    pensionContributionsCertificateUrl: str(
      docs.pension_contributions_certificate_url,
    ),
    financierReviewedBy: null,
    financierReviewedAt: str(app.financier_approved_at),
    mvdReviewedBy: null,
    mvdReviewedAt: str(app.mvd_approved_at),
    createdAt: str(raw.created_at),
    updatedAt: null,
  };
}

export function mapUserMeToRegistrationInfo(
  u: User,
  application: Application | null,
): RegistrationInfo {
  return {
    stage: "registration",
    isPhoneVerified: true,
    isNameFilled: Boolean(u.firstName && u.lastName),
    isDocumentsUploaded: u.isDocumentsUploaded,
    isEmailVerified: u.isEmailVerified,
    hasSelfie: Boolean(u.selfieUrl),
    hasApplication: application != null,
    applicationStatus: application?.status ?? null,
    role: u.role ?? "client",
    nextStep: "",
  };
}

/**
 * Версия схемы me-кэша (см. `ME_CACHE_SCHEMA_VERSION` в middleware.ts).
 * Должна совпадать со значением в middleware — middleware читает напрямую
 * (там копия константы), а внутри клиентского кода используем эту.
 * При бампе на стороне middleware — менять и здесь.
 */
// v5: добавлено поле `activeRentalId` (активная аренда клиента).
// Legacy-кэши без него инвалидируются → middleware форсит fetchMe.
export const ME_CACHE_SCHEMA_VERSION = 5;

/** Minimal профиля для Next.js middleware cookie + redirects. */
export function mapUserMeToMiddlewareMe(raw: Record<string, any>): {
  schemaVersion: number;
  id: string;
  isEmailVerified: boolean;
  isDocumentsUploaded: boolean;
  isInformationsFilled: boolean;
  isCitizenKz: boolean | null;
  isContractsSigned: boolean | null;
  isPhotosUploaded: boolean | null;
  isCertificatesUploaded: boolean;
  email: string | null;
  role: string | null;
  /**
   * `transaction_type` последней транзакции кошелька (если есть). Используется
   * middleware'ом для определения, выдан ли уже бонус за загрузку документов —
   * чтобы не возвращать пользователя на `/auth/upload-document/finish` повторно.
   */
  lastTransactionType: string | null;
  /** Бонус «10 000 ₸ за документы» уже зачислен. */
  earlyDocsBonusGranted: boolean;
  /** Окно выдачи бонуса (24 ч с регистрации) истекло. */
  earlyDocsBonusWindowExpired: boolean;
  /**
   * Активный осмотр механика (если есть). Middleware использует его,
   * чтобы редиректить механика на /mechanic/inspection/{id}, пока он
   * не завершит/не отменит. Только PENDING/IN_PROGRESS — COMPLETED и
   * CANCELLED не считаются активными.
   */
  activeInspectionId: string | null;
  /**
   * Активная аренда клиента (RESERVED/IN_USE/DELIVERING/SCHEDULED).
   * Middleware редиректит на /client/rent/{id} симметрично
   * activeInspectionId для механика.
   */
  activeRentalId: string | null;
} {
  const u = mapUserMePayload(raw);
  const lastTx = raw?.last_transaction;
  const lastTransactionType =
    lastTx && typeof lastTx === "object" && typeof lastTx.transaction_type === "string"
      ? (lastTx.transaction_type as string)
      : null;
  const bonus = mapEarlyDocsBonus(raw?.early_docs_bonus);
  // active_inspection в /me — источник правды: PENDING/IN_USE из БД,
  // конкретно для редиректа. lastInspection может быть и COMPLETED, поэтому
  // по нему ориентироваться нельзя. На случай отсутствия поля (стейджи на
  // старой ручке) — fallback на эвристику по lastInspection.status.
  // Legacy `IN_PROGRESS` бэка уже схлопывается в `IN_USE` в mapLastInspection.
  const activeInspectionId =
    u.activeInspection?.id ??
    (u.lastInspection &&
    (u.lastInspection.status === "PENDING" ||
      u.lastInspection.status === "IN_USE")
      ? u.lastInspection.id
      : null);
  // active_rental — единственный источник правды для активной аренды
  // клиента, без эвристик / fallback'ов (бэк уже фильтрует по
  // end_time IS NULL и нужным rental_status'ам).
  const activeRentalId = u.activeRental?.id ?? null;
  return {
    schemaVersion: ME_CACHE_SCHEMA_VERSION,
    id: u.id,
    isEmailVerified: u.isEmailVerified,
    isDocumentsUploaded: u.isDocumentsUploaded,
    isInformationsFilled: u.isInformationsFilled ?? false,
    isCitizenKz: u.isCitizenKz,
    isContractsSigned: u.isContractsSigned ?? null,
    isPhotosUploaded: u.isPhotosUploaded ?? null,
    isCertificatesUploaded: u.isCertificatesUploaded,
    email: u.email,
    role: u.role,
    lastTransactionType,
    earlyDocsBonusGranted: bonus.granted,
    earlyDocsBonusWindowExpired: bonus.windowExpired,
    activeInspectionId,
    activeRentalId,
  };
}
