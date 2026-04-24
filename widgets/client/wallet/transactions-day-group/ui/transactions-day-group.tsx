"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  formatGroupDayLabel,
  formatTenge,
  type TxDayGroup,
} from "@/features/client/wallet";
import { TransactionRow } from "@/widgets/client/wallet/transaction-row";
import styles from "./transactions-day-group.module.scss";

interface TransactionsDayGroupProps {
  group: TxDayGroup;
  now?: Date;
}

export function TransactionsDayGroup({ group, now }: TransactionsDayGroupProps) {
  const t = useTranslations("clientWallet.date");
  const label = formatGroupDayLabel(
    group,
    (key) => t(key),
    now,
  );
  const sumPositive = group.sum >= 0;

  return (
    <div className={styles.group}>
      <div className={styles.head}>
        <div className={styles.day}>{label}</div>
        <div
          className={`${styles.sum} ${sumPositive ? styles.sumPositive : styles.sumNegative}`}
        >
          {formatTenge(group.sum, true)}
        </div>
      </div>
      <div className={styles.list}>
        {group.items.map((tx, index) => (
          <TransactionRow
            key={tx.id}
            tx={tx}
            isLast={index === group.items.length - 1}
          />
        ))}
      </div>
    </div>
  );
}
