"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Users, UserCheck, Wallet } from "lucide-react";
import styles from "./stats-row.module.scss";

interface Props {
  totalReferred: number;
  activeReferred: number;
  totalReferrerBonusAmount: number;
  formatAmount: (value: number) => string;
}

export function StatsRow({
  totalReferred,
  activeReferred,
  totalReferrerBonusAmount,
  formatAmount,
}: Props) {
  const t = useTranslations("clientReferral");

  return (
    <section className={styles.row} aria-label={t("stats.aria")}>
      <div className={styles.cells}>
      <div className={styles.cell}>
        <div className={styles.topRow}>
          <div className={styles.iconWrap} aria-hidden>
            <Users size={16} strokeWidth={1.8} />
          </div>
          <span className={styles.value}>{totalReferred}</span>
        </div>
        <span className={styles.label}>{t("stats.invited")}</span>
      </div>
      <div className={styles.cell}>
        <div className={styles.topRow}>
          <div className={styles.iconWrap} aria-hidden>
            <UserCheck size={16} strokeWidth={1.8} />
          </div>
          <span className={styles.value}>{activeReferred}</span>
        </div>
        <span className={styles.label}>{t("stats.active")}</span>
      </div>
      <div className={styles.cell}>
        <div className={styles.topRow}>
          <div className={styles.iconWrap} aria-hidden>
            <Wallet size={16} strokeWidth={1.8} />
          </div>
          <span className={styles.value}>
            {formatAmount(totalReferrerBonusAmount)}
            <span className={styles.unit}>₸</span>
          </span>
        </div>
        <span className={styles.label}>{t("stats.earned")}</span>
      </div>
      </div>

      <dl className={styles.legend}>
        <div className={styles.legendItem}>
          <dt className={styles.legendTerm}>{t("stats.invited")}</dt>
          <dd className={styles.legendDef}>{t("stats.legendInvited")}</dd>
        </div>
        <div className={styles.legendItem}>
          <dt className={styles.legendTerm}>{t("stats.active")}</dt>
          <dd className={styles.legendDef}>{t("stats.legendActive")}</dd>
        </div>
      </dl>
    </section>
  );
}
