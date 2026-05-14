"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Clock, Calendar, BellRing, RotateCw } from "lucide-react";
import { formatDateDisplay } from "@/shared/lib/format-date";
import { formatPhoneDisplay } from "@/shared/lib/format-phone";
import type { SentGuarantorRequestDto } from "@/entities/client/guarantor";
import { PartyAvatar } from "../../../shared/party-avatar";
import styles from "./pending-invite-card.module.scss";

interface PendingInviteCardProps {
  request: SentGuarantorRequestDto;
  pendingKind: "remind" | null;
  onRemind: () => void;
}

export function PendingInviteCard({
  request,
  pendingKind,
  onRemind,
}: PendingInviteCardProps) {
  const t = useTranslations("clientGuarantor.pendingInvite");
  const phone = request.guarantor?.phone || request.guarantor_phone;
  const fullName = request.guarantor
    ? [request.guarantor.last_name, request.guarantor.first_name]
        .filter(Boolean)
        .join(" ") ||
      request.guarantor.full_name ||
      formatPhoneDisplay(phone)
    : t("unregisteredName");

  const remindBusy = pendingKind === "remind";

  return (
    <article className={styles.card}>
      <span className={styles.statusPill}>
        <span className={styles.statusDot} aria-hidden />
        {t("statusLabel")}
      </span>

      <div className={styles.head}>
        <PartyAvatar
          firstName={request.guarantor?.first_name ?? null}
          lastName={request.guarantor?.last_name ?? null}
          seed={request.guarantor?.id ?? request.id}
        />
        <div className={styles.headBody}>
          <div className={styles.name}>{fullName}</div>
          <div className={styles.phone}>{formatPhoneDisplay(phone)}</div>
          {!request.guarantor && (
            <div className={styles.unregistered}>
              <Clock size={11} strokeWidth={1.8} aria-hidden /> {t("unregisteredHint")}
            </div>
          )}
        </div>
      </div>

      <div className={styles.metaRow}>
        <span className={styles.metaChip}>
          <Calendar size={11} strokeWidth={1.8} aria-hidden />
          {t("sentOn")}: {formatDateDisplay(request.created_at)}
        </span>
      </div>

      {request.reason && (
        <p className={styles.reason}>
          <BellRing
            size={13}
            strokeWidth={1.8}
            aria-hidden
            className={styles.reasonIcon}
          />
          <span>{request.reason}</span>
        </p>
      )}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.remindBtn}
          onClick={onRemind}
          disabled={remindBusy}
        >
          {remindBusy ? (
            <span className={styles.spinner} aria-hidden />
          ) : (
            <>
              <RotateCw size={14} strokeWidth={1.8} aria-hidden />
              <span>{t("remind")}</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
