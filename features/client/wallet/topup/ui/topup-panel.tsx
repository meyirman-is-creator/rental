"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { CreditCard } from "lucide-react";
import { formatTenge } from "../../filter-transactions";
import {
  TOPUP_QUICK_AMOUNTS,
  useTopupAmount,
} from "../model/use-topup-amount";
import styles from "./topup-panel.module.scss";

interface TopupPanelProps {
  onTopup?: (amount: number) => void;
  onOpenPaymentTerms?: () => void;
}

export function TopupPanel({ onTopup, onOpenPaymentTerms }: TopupPanelProps) {
  const t = useTranslations("clientWallet.topup");
  const {
    selected,
    custom,
    amount,
    onSelectPreset,
    onCustomChange,
  } = useTopupAmount();
  const hasAmount = amount > 0;

  return (
    <div className={styles.panel}>
      <div className={styles.title}>{t("title")}</div>
      <div className={styles.subtitle}>{t("subtitle")}</div>

      <div className={styles.grid}>
        {TOPUP_QUICK_AMOUNTS.map((value) => {
          const active = !custom && selected === value;
          return (
            <button
              key={value}
              type="button"
              className={`${styles.preset} ${active ? styles.presetActive : ""}`}
              onClick={() => onSelectPreset(value)}
            >
              {formatTenge(value)}
            </button>
          );
        })}
      </div>

      <label
        className={`${styles.custom} ${custom ? styles.customActive : ""}`}
      >
        <span className={styles.customLabel}>{t("customLabel")}</span>
        <input
          inputMode="numeric"
          value={custom}
          onChange={(e) => onCustomChange(e.target.value)}
          placeholder="0"
          className={styles.customInput}
        />
        <span className={styles.customCurrency}>₸</span>
      </label>

      <button
        type="button"
        className={styles.cta}
        disabled={!hasAmount}
        onClick={() => hasAmount && onTopup?.(amount)}
      >
        {hasAmount ? t("ctaWithAmount", { amount: formatTenge(amount) }) : t("cta")}
      </button>

      <button type="button" className={styles.payBtn}>
        <CreditCard size={14} strokeWidth={1.8} aria-hidden />
        <span>{t("card")}</span>
      </button>

      {onOpenPaymentTerms ? (
        <button
          type="button"
          className={styles.paymentTerms}
          onClick={onOpenPaymentTerms}
        >
          {t("paymentTerms")}
        </button>
      ) : null}
    </div>
  );
}
