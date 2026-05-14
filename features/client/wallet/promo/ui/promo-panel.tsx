"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Gift, Check, X } from "lucide-react";
import { usePromo, type PromoApplyResult } from "../model/use-promo";
import styles from "./promo-panel.module.scss";

interface PromoPanelProps {
  onApplied?: (result: PromoApplyResult) => void;
}

export function PromoPanel({ onApplied }: PromoPanelProps) {
  const t = useTranslations("clientWallet.promo");
  const { code, state, setCode, apply, reset } = usePromo({ onApplied });

  const isSuccess = state.status === "success";
  const isError = state.status === "error";

  const inputBoxClass = [
    styles.inputBox,
    isSuccess ? styles.inputBoxSuccess : "",
    isError ? styles.inputBoxError : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.iconWrap}>
          <Gift size={18} strokeWidth={1.8} aria-hidden />
        </span>
        <div>
          <div className={styles.title}>{t("title")}</div>
          <div className={styles.subtitle}>{t("subtitle")}</div>
        </div>
      </div>

      <div className={inputBoxClass}>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={t("placeholder")}
          className={styles.input}
        />
        {code && (
          <button
            type="button"
            className={styles.clearBtn}
            onClick={reset}
            aria-label={t("clear")}
          >
            <X size={14} strokeWidth={1.8} aria-hidden />
          </button>
        )}
        <button
          type="button"
          className={styles.applyBtn}
          disabled={!code || state.status === "applying"}
          onClick={apply}
        >
          {t("apply")}
        </button>
      </div>

      {isSuccess && (
        <div className={`${styles.message} ${styles.messageSuccess}`}>
          <Check size={14} strokeWidth={2} aria-hidden />
          <span>
            {state.result.labelKey
              ? t(state.result.labelKey, { amount: state.result.amount })
              : t("results.generic", { amount: state.result.amount })}
          </span>
        </div>
      )}

      {isError && (
        <div className={`${styles.message} ${styles.messageError}`}>
          <X size={14} strokeWidth={2} aria-hidden />
          <span>{t(state.messageKey)}</span>
        </div>
      )}
    </div>
  );
}
