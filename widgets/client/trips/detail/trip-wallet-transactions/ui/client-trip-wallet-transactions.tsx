"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { ClientTripWalletTransaction } from "@/entities/client/trip/detail";
import {
  formatClientTripDateTime,
  formatClientTripMoney,
} from "@/features/client/trips/detail";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

interface ClientTripWalletTransactionsProps {
  transactions: ClientTripWalletTransaction[];
}

export function ClientTripWalletTransactions({
  transactions,
}: ClientTripWalletTransactionsProps) {
  const t = useTranslations("clientTripDetail");

  if (transactions.length === 0) return null;

  return (
    <section className={styles.transactionsSection}>
      <h3 className={styles.transactionsTitle}>{t("transactions.title")}</h3>
      <div className={styles.transactionsScroll}>
        <table className={styles.transactionsTable}>
          <thead>
            <tr>
              <th className={styles.transactionsTh}>{t("transactions.colDate")}</th>
              <th className={styles.transactionsTh}>{t("transactions.colType")}</th>
              <th className={styles.transactionsTh}>{t("transactions.colDesc")}</th>
              <th className={styles.transactionsTh}>{t("transactions.colAmount")}</th>
              <th className={styles.transactionsTh}>
                {t("transactions.colBalanceBefore")}
              </th>
              <th className={styles.transactionsTh}>
                {t("transactions.colBalanceAfter")}
              </th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => {
              const neg = tx.amount < 0;
              return (
                <tr key={`${tx.id}-${tx.at}`}>
                  <td className={styles.transactionsTd}>
                    {formatClientTripDateTime(tx.at)}
                  </td>
                  <td className={styles.transactionsTd}>
                    {t(`txTypes.${tx.transaction_type}`)}
                  </td>
                  <td className={`${styles.transactionsTd} ${styles.transactionsTdDesc}`}>
                    {tx.description ?? "—"}
                  </td>
                  <td
                    className={`${styles.transactionsTd} ${styles.transactionsTdMono} ${
                      neg ? styles.transactionsTdAmountNegative : ""
                    }`}
                  >
                    {formatClientTripMoney(tx.amount)}
                  </td>
                  <td className={`${styles.transactionsTd} ${styles.transactionsTdMono}`}>
                    {formatClientTripMoney(tx.balance_before)}
                  </td>
                  <td className={`${styles.transactionsTd} ${styles.transactionsTdMono}`}>
                    {formatClientTripMoney(tx.balance_after)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
