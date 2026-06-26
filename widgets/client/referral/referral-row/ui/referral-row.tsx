"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { UserRound } from "lucide-react";
import type { ReferralListItem } from "@/entities/client/referral";
import styles from "./referral-row.module.scss";

interface Props {
  item: ReferralListItem;
  formatDate: (iso: string) => string;
  formatAmount: (value: number) => string;
}

export function ReferralRow({ item, formatDate, formatAmount }: Props) {
  const t = useTranslations("clientReferral");
  const statusLabel =
    item.status === "active" ? t("row.statusActive") : t("row.statusJoined");

  return (
    <article className={styles.row}>
      <div className={styles.avatar} aria-hidden>
        <UserRound size={18} strokeWidth={1.8} />
      </div>
      <div className={styles.main}>
        <div className={styles.headLine}>
          <span className={styles.name}>{item.refereeName}</span>
          <span
            className={styles.statusBadge}
            data-status={item.status}
          >
            {statusLabel}
          </span>
        </div>
        <div className={styles.subLine}>
          {item.refereePhoneMasked ? (
            <span className={styles.phone}>{item.refereePhoneMasked}</span>
          ) : null}
          <span className={styles.dot} aria-hidden>
            ·
          </span>
          <span className={styles.boundAt}>{formatDate(item.boundAt)}</span>
        </div>
        <div className={styles.metrics}>
          <span className={styles.metric}>
            {t("row.rentals", { count: item.rewardedRentalsCount })}
          </span>
          <span className={styles.metric} data-tone="accent">
            {`+${formatAmount(item.bonusEarned)} ₸`}
          </span>
        </div>
      </div>
    </article>
  );
}
