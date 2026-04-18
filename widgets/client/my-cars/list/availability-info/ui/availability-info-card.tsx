"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { MdInfoOutline } from "react-icons/md";
import {
  REQUIRED_DAYS_PER_MONTH,
  REQUIRED_MINUTES_PER_MONTH,
  formatMinutes,
} from "@/features/client/my-cars/list/availability-badge";
import styles from "@/page-layers/client/my-cars/list/ui/client-my-cars-page.module.scss";

export function AvailabilityInfoCard() {
  const t = useTranslations("clientMyCars.availabilityInfo");

  return (
    <section className={styles.infoCard} aria-label={t("title")}>
      <div className={styles.infoCardIcon}>
        <MdInfoOutline size={22} aria-hidden />
      </div>

      <div className={styles.infoCardBody}>
        <h2 className={styles.infoCardTitle}>{t("title")}</h2>
        <p className={styles.infoCardDescription}>
          {t("description", {
            days: REQUIRED_DAYS_PER_MONTH,
            minutes: formatMinutes(REQUIRED_MINUTES_PER_MONTH),
          })}
        </p>

        <ul className={styles.infoCardLegend}>
          <li className={styles.infoCardLegendItem}>
            <span
              className={`${styles.infoCardLegendDot} ${styles.infoCardLegendDotOk}`}
              aria-hidden
            />
            <span>{t("legendOk")}</span>
          </li>
          <li className={styles.infoCardLegendItem}>
            <span
              className={`${styles.infoCardLegendDot} ${styles.infoCardLegendDotLow}`}
              aria-hidden
            />
            <span>{t("legendLow")}</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
