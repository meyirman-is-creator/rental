"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { MdVerified } from "react-icons/md";
import styles from "./vehicle-insurance.module.scss";

export function VehicleInsurance() {
  const t = useTranslations("clientMap.insurance");
  return (
    <div className={styles.block}>
      <h5 className={styles.title}>{t("title")}</h5>
      <div className={styles.tags}>
        <span className={styles.tag}>
          <MdVerified size={18} aria-hidden />
          {t("ogpo")}
        </span>
        <span className={styles.tag}>
          <MdVerified size={18} aria-hidden />
          {t("roadHelp")}
        </span>
      </div>
    </div>
  );
}
