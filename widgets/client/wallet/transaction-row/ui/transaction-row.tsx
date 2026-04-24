"use client";

import React from "react";
import type { WalletTransactionDto } from "@/entities/client/wallet";
import {
  formatHHMM,
  formatTenge,
  getTxIcon,
  getTxKindStyle,
} from "@/features/client/wallet";
import styles from "./transaction-row.module.scss";

interface TransactionRowProps {
  tx: WalletTransactionDto;
  isLast?: boolean;
}

export function TransactionRow({ tx, isLast }: TransactionRowProps) {
  const Icon = getTxIcon(tx.type);
  const style = getTxKindStyle(tx.kind);
  const description =
    tx.description && tx.description.trim() && tx.description !== tx.label
      ? tx.description
      : null;

  return (
    <div className={`${styles.row} ${isLast ? styles.rowLast : ""}`}>
      <span
        className={styles.iconBox}
        style={{ background: style.bg, color: style.fg }}
      >
        <Icon size={18} aria-hidden />
      </span>
      <div className={styles.body}>
        <div className={styles.label}>{tx.label}</div>
        <div className={styles.time}>{formatHHMM(tx.created_at)}</div>
        {description && (
          <div className={styles.detail}>{description}</div>
        )}
      </div>
      <div className={styles.amounts}>
        <div className={styles.amount} style={{ color: style.amount }}>
          {formatTenge(tx.amount, true)}
        </div>
        <div className={styles.balanceAfter}>{formatTenge(tx.balance_after)}</div>
      </div>
    </div>
  );
}
