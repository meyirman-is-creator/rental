"use client";

import { Clock3 } from "lucide-react";
import { useTranslations } from "next-intl";
import styles from "./tariff-info-card.module.scss";

interface Props {
  tariffType: "minutes" | "hours" | "days";
  duration: number | null;
  basePrice: number;
  openFee: number;
  deliveryFee: number;
}

// Карточка тарифа в overview клиентской аренды — место механиковского
// InspectionTimer'а в той же визуальной нише. Показывает: тариф,
// длительность (если есть), базовую цену, открытие, доставку.
export function TariffInfoCard({
  tariffType,
  duration,
  basePrice,
  openFee,
  deliveryFee,
}: Props) {
  const t = useTranslations("clientRentOverview");

  const rows: Array<{ key: string; label: string; value: string }> = [];
  if (basePrice > 0) {
    rows.push({
      key: "base",
      label: t("tariff.basePrice"),
      value: `${basePrice.toLocaleString()} ₸`,
    });
  }
  if (openFee > 0) {
    rows.push({
      key: "open",
      label: t("tariff.openFee"),
      value: `${openFee.toLocaleString()} ₸`,
    });
  }
  if (deliveryFee > 0) {
    rows.push({
      key: "delivery",
      label: t("tariff.deliveryFee"),
      value: `${deliveryFee.toLocaleString()} ₸`,
    });
  }

  return (
    <section className={styles.block}>
      <header className={styles.head}>
        <span className={styles.iconWrap} aria-hidden>
          <Clock3 size={18} />
        </span>
        <div className={styles.headText}>
          <span className={styles.phaseLabel}>{t("tariff.title")}</span>
          <span className={styles.elapsedText}>
            {t(`tariff.type.${tariffType}`)}
            {duration ? ` · ${duration}` : ""}
          </span>
        </div>
      </header>

      {rows.length > 0 ? (
        <dl className={styles.dl}>
          {rows.map((r) => (
            <div key={r.key} className={styles.row}>
              <dt>{r.label}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </section>
  );
}
