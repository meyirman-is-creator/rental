"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  MdAccountBalanceWallet,
  MdAutoAwesome,
  MdInfoOutline,
} from "react-icons/md";
import { formatTenge } from "@/features/client/wallet";
import styles from "./balance-hero.module.scss";

interface BalanceHeroProps {
  balance: number;
  bonus: number;
}

export function BalanceHero({ balance, bonus }: BalanceHeroProps) {
  const t = useTranslations("clientWallet.hero");
  const negative = balance < 0;
  const hasBonus = bonus > 0;

  return (
    <div className={styles.card}>
      <div className={styles.glow} aria-hidden />

      <div className={styles.section}>
        <div className={styles.row}>
          <span className={styles.iconBox}>
            <MdAccountBalanceWallet size={18} aria-hidden />
          </span>
          <span className={styles.label}>{t("mainLabel")}</span>
        </div>
        <div
          className={`${styles.mainAmount} ${negative ? styles.mainAmountNegative : ""}`}
        >
          {formatTenge(balance)}
        </div>
        <div className={styles.hint}>
          {negative ? t("negativeHint") : t("availableHint")}
        </div>
      </div>

      <div className={styles.divider} aria-hidden />

      <div className={`${styles.section} ${styles.bonusSection}`}>
        <div className={styles.bonusRow}>
          <div className={styles.row}>
            <span className={`${styles.iconBox} ${styles.iconBoxBonus}`}>
              <MdAutoAwesome size={16} aria-hidden />
            </span>
            <span className={styles.label}>{t("bonusLabel")}</span>
          </div>
          <div
            className={`${styles.bonusAmount} ${hasBonus ? styles.bonusAmountActive : ""}`}
          >
            {formatTenge(bonus)}
          </div>
        </div>
        <div className={styles.note}>
          <MdInfoOutline size={13} aria-hidden className={styles.noteIcon} />
          <span>{t("bonusNote")}</span>
        </div>
      </div>
    </div>
  );
}
