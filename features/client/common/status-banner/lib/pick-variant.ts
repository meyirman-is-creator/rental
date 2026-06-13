/**
 * Чистая функция выбора варианта баннера по текущему `User`.
 *
 * Правила соответствуют дереву решений из `azv-webview/UserStatusBanner.tsx`,
 * минус ветки `client` (middleware всё равно не пускает таких в `/client/*`),
 * `REJECTFIRSTCERT` (требование владельца продукта) и
 * `hasGuarantorPendingApproval` (мёртвый код в исходнике).
 */

import {
  Clock,
  FileSignature,
  FileWarning,
  ShieldOff,
  Users,
} from "lucide-react";
import type { useTranslations } from "next-intl";
import type { User } from "@/entities/auth/me";
import {
  hasAcceptedGuarantorRelationship,
  hasActiveAccess,
  hasGuarantorButMvdPending,
} from "@/entities/auth/me";
import type { BannerVariant } from "./types";
import { WHATSAPP_SUPPORT_URL } from "./types";

type T = ReturnType<typeof useTranslations>;

export function pickVariant(user: User | null, t: T): BannerVariant | null {
  if (!user || hasActiveAccess(user)) return null;

  const role = user.role ?? "";

  // ── Группа «модерация» — все ждущие состояния выглядят одинаково ────────
  const isModeration =
    role === "PENDINGTOFIRST" ||
    role === "PENDINGTOSECOND" ||
    (role === "REJECTFIRST" && hasGuarantorButMvdPending(user));

  if (isModeration) {
    return {
      key: "moderation",
      // Оранжевый — основной акцент бренда. Ждущие состояния не алармят
      // как «доступ заблокирован», но видны.
      tone: "accent",
      icon: Clock,
      title: t("pendingToFirstStatusBannerTitle"),
      description: t("pendingToFirstStatusBannerSubtitle"),
      action: {
        kind: "whatsapp",
        href: WHATSAPP_SUPPORT_URL,
        label: t("accelerateVerification"),
      },
    };
  }

  // ── Гарант принят, договоры в процессе подписания ─────────────────────
  // Эти ветки идут раньше «отказа финансиста», потому что у REJECTFIRST
  // с принятой заявкой именно подписи — следующий шаг, а не поиск гаранта.
  if (role === "REJECTFIRST" && hasAcceptedGuarantorRelationship(user)) {
    const contract = user.guarantor.contract;
    const signedCount =
      (contract.guarantorContractSigned ? 1 : 0) +
      (contract.mainContractSigned ? 1 : 0);

    if (signedCount === 0) {
      // Заявка принята, ни один договор не подписан.
      return {
        key: "guarantorAcceptedUnsigned",
        tone: "accent",
        icon: FileSignature,
        title: t("guarantorAcceptedUnsignedTitle"),
        description: t("guarantorAcceptedUnsignedMessage"),
        action: {
          kind: "route",
          href: "/client/guarantor/my-guarantors",
          label: t("openGuarantor"),
        },
      };
    }

    if (signedCount === 1) {
      // Один из двух подписан — ждём второй.
      return {
        key: "guarantorPartialSigned",
        tone: "accent",
        icon: FileSignature,
        title: t("guarantorPartialSignedTitle"),
        description: t("guarantorPartialSignedMessage"),
        action: {
          kind: "route",
          href: "/client/guarantor/my-guarantors",
          label: t("openGuarantor"),
        },
      };
    }
    // signedCount === 2 → оба подписаны. Дальше падаем в обычные ветки
    // («модерация» если решение модерации не вынесено, либо hasActiveAccess
    // уже отрубил баннер выше).
  }

  // ── Отказ финансиста по финансовой части ──────────────────────────────
  if (role === "REJECTFIRST") {
    return {
      key: "rejectfirst",
      tone: "danger",
      icon: Users,
      title: t("financialRejectionTitle"),
      description: t("financialRejectionMessage"),
      action: {
        kind: "route",
        href: "/client/guarantor/my-guarantors",
        label: t("goToGuarantor"),
      },
    };
  }

  // ── Отказ по документам — заново загрузить ─────────────────────────────
  if (role === "REJECTFIRSTDOC") {
    return {
      key: "rejectdoc",
      // Синий — не блок, а «исправь и продолжай»: документы ещё можно
      // перезагрузить, доступ потом откроется. Меньше алармы, чем red.
      tone: "info",
      icon: FileWarning,
      title: t("documentRejectionTitle"),
      description: t("documentRejectionMessage"),
      reason: user.application?.reason ?? null,
      action: {
        kind: "route",
        href: "/auth/upload-document/photos",
        label: t("documentReuploadCta"),
      },
    };
  }

  // ── Отказ модерации — финальное состояние, без CTA ───────────────────
  // (Сам экран остаётся как safety-net: основной поток — авто-выход в
  // middleware/AuthProvider при role === REJECTSECOND.)
  if (role === "REJECTSECOND") {
    return {
      key: "rejectmoderation",
      tone: "danger",
      icon: ShieldOff,
      title: t("mvdRejectionTitle"),
      description: t("mvdRejectionMessage"),
      reason: user.application?.reason ?? null,
      action: null,
    };
  }

  return null;
}
