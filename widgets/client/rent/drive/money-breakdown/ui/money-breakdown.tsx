"use client";

import { useTranslations } from "next-intl";
import type { RentalMoney } from "@/entities/client/rent/flow";
import styles from "./money-breakdown.module.scss";

interface Props {
  money: RentalMoney;
  /** Если true — рендерит компактную версию (без breakdown-таблицы). */
  compact?: boolean;
}

const FIELD_KEYS = [
  "base_price",
  "open_fee",
  "delivery_fee",
  "waiting_fee",
  "overtime_fee",
  "distance_fee",
  "driver_fee",
  "rebooking_fee",
  "delivery_penalty_fee",
] as const;

// Таблица декомпозиции аренды: каждое ненулевое поле + итог + уже оплачено.
// Для owner: rentDrivePage / rentOverviewPage просто не рендерят этот
// виджет (см. условный рендер по is_owner).
export function MoneyBreakdown({ money, compact = false }: Props) {
  const t = useTranslations("clientRentDrive");

  const rows = FIELD_KEYS.filter((k) => (money.breakdown[k] ?? 0) > 0);

  return (
    <section className={styles.card}>
      <h2 className={styles.title}>{t("money.title")}</h2>
      {!compact && rows.length > 0 && (
        <dl className={styles.dl}>
          {rows.map((k) => (
            <div className={styles.row} key={k}>
              <dt>{t(`money.breakdown.${k}`)}</dt>
              <dd>{(money.breakdown[k] ?? 0).toLocaleString()} ₸</dd>
            </div>
          ))}
        </dl>
      )}
      <div className={styles.totalRow}>
        <span>{t("money.finalTotal")}</span>
        <strong>{money.final_total.toLocaleString()} ₸</strong>
      </div>
      <div className={styles.row}>
        <span>{t("money.alreadyPayed")}</span>
        <span>{money.already_payed.toLocaleString()} ₸</span>
      </div>
      {money.projected_due > 0 && (
        <div className={styles.row}>
          <span>{t("money.projectedDue")}</span>
          <strong>{money.projected_due.toLocaleString()} ₸</strong>
        </div>
      )}
    </section>
  );
}
