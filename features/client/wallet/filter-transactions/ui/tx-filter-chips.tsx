"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type {
  WalletTransactionsCounts,
  WalletTxKind,
} from "@/entities/client/wallet";
import styles from "./tx-filter-chips.module.scss";

interface TxFilterChipsProps {
  value: WalletTxKind;
  counts: WalletTransactionsCounts;
  onChange: (kind: WalletTxKind) => void;
}

const ORDER: WalletTxKind[] = ["all", "in", "out", "neu"];

export function TxFilterChips({ value, counts, onChange }: TxFilterChipsProps) {
  const t = useTranslations("clientWallet.filters");

  return (
    <div className={styles.row} role="tablist" aria-label={t("aria")}>
      {ORDER.map((kind) => {
        const active = value === kind;
        return (
          <button
            key={kind}
            type="button"
            role="tab"
            aria-selected={active}
            className={`${styles.chip} ${active ? styles.chipActive : ""}`}
            onClick={() => onChange(kind)}
          >
            <span className={styles.chipLabel}>{t(kind)}</span>
            <span className={styles.chipCount}>{counts[kind] ?? 0}</span>
          </button>
        );
      })}
    </div>
  );
}
