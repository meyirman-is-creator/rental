/**
 * Хелперы для определения, на каком шаге заявка пользователя и какой
 * доступ у него есть. Источник идей — `userAccess.ts` из `azv-webview`,
 * но привязан к нашему `User`-типу.
 *
 * НЕ переносим `hasGuarantorPendingApproval`: в оригинале его проверки
 * совпадают и хелпер всегда возвращает `false`.
 */

import type { User } from "../model/types";

const ROLE_USER = "user";
const ROLE_REJECT_FIRST = "REJECTFIRST";

/**
 * Есть полностью подписанная связь — оба гарантовских договора. После фикса
 * `guarantorsForMeCount` теперь считает только такие связи, поэтому семантика
 * совпадает с `user.guarantor.fullySignedCount > 0`.
 */
export function hasAnyGuarantor(user: User | null): boolean {
  if (!user) return false;
  return (user.guarantorsForMeCount ?? 0) > 0;
}

/** Гарант принял заявку — связь активна, но подписи могут быть ещё не сделаны. */
export function hasAcceptedGuarantorRelationship(user: User | null): boolean {
  if (!user) return false;
  return Boolean(user.guarantor?.hasAcceptedRelationship);
}

export function isMvdApproved(user: User | null): boolean {
  if (!user) return false;
  const app = user.application;
  return Boolean(
    app && app.mvdStatus === "approved" && app.mvdApprovedAt !== null,
  );
}

/** МВД ещё не вынес решения: статус pending или ни approve, ни reject не проставлены. */
export function isMvdPending(user: User | null): boolean {
  if (!user) return false;
  const app = user.application;
  if (!app) return false;
  if (app.mvdStatus === "pending") return true;
  return app.mvdApprovedAt === null && app.mvdRejectedAt === null;
}

/**
 * REJECTFIRST уже привёл гаранта (оба договора подписаны), но модерация ещё
 * не вынесла решение — показываем «модерация» вместо «отказ финансиста».
 * Если гарант только принял заявку или подписал один из двух договоров —
 * это отдельные баннеры (guarantorAcceptedUnsigned / guarantorPartialSigned).
 */
export function hasGuarantorButMvdPending(user: User | null): boolean {
  if (!user || user.role !== ROLE_REJECT_FIRST) return false;
  return hasAnyGuarantor(user) && isMvdPending(user);
}

/**
 * Полный доступ: либо роль `user`, либо `REJECTFIRST` с активным гарантом
 * и одобрением МВД. В этих случаях `UserStatusBanner` не рисуется.
 */
export function hasActiveAccess(user: User | null): boolean {
  if (!user) return false;
  if (user.role === ROLE_USER) return true;
  if (user.role === ROLE_REJECT_FIRST) {
    return hasAnyGuarantor(user) && isMvdApproved(user);
  }
  return false;
}
