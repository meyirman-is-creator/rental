"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, Bell } from "lucide-react";
import { formatPhoneDisplay } from "@/shared/lib/format-phone";
import type { IncomingRequestDto } from "@/entities/client/guarantor";
import { PartyAvatar } from "../../../shared/party-avatar";
import styles from "./incoming-card.module.scss";

interface IncomingCardProps {
  request: IncomingRequestDto;
  pendingKind: "accept" | "reject" | null;
  onAccept: () => void;
  onDecline: () => void;
}

export function IncomingCard({
  request,
  pendingKind,
  onAccept,
  onDecline,
}: IncomingCardProps) {
  const t = useTranslations("clientGuarantor.incoming");
  const p = request.requestor;
  const fullName =
    [p.last_name, p.first_name].filter(Boolean).join(" ") ||
    p.full_name ||
    formatPhoneDisplay(p.phone);

  const acceptBusy = pendingKind === "accept";
  const rejectBusy = pendingKind === "reject";
  const anyBusy = pendingKind !== null;

  return (
    <article className={styles.card}>
      <span className={styles.badge}>
        <Bell size={11} strokeWidth={2} aria-hidden /> {t("badge")}
      </span>

      <div className={styles.head}>
        <PartyAvatar
          firstName={p.first_name}
          lastName={p.last_name}
          seed={p.id}
        />
        <div className={styles.headBody}>
          <div className={styles.name}>{fullName}</div>
          <div className={styles.phone}>{formatPhoneDisplay(p.phone)}</div>
        </div>
      </div>

      {request.reason && (
        <p className={styles.reason}>{request.reason}</p>
      )}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.declineBtn}
          onClick={onDecline}
          disabled={anyBusy}
        >
          {rejectBusy ? (
            <span className={styles.spinnerDark} aria-hidden />
          ) : (
            t("decline")
          )}
        </button>
        <button
          type="button"
          className={styles.acceptBtn}
          onClick={onAccept}
          disabled={anyBusy}
        >
          {acceptBusy ? (
            <span className={styles.spinner} aria-hidden />
          ) : (
            <>
              <span>{t("accept")}</span>
              <ArrowRight size={14} strokeWidth={2} aria-hidden />
            </>
          )}
        </button>
      </div>
    </article>
  );
}
