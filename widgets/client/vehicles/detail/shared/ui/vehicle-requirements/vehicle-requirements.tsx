"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { MdBadge, MdAccountBalanceWallet } from "react-icons/md";
import styles from "./vehicle-requirements.module.scss";

export function VehicleRequirements() {
  const t = useTranslations("clientMap.requirements");
  return (
    <div className={styles.block}>
      <h5 className={styles.title}>{t("title")}</h5>
      <div className={styles.list}>
        <div className={styles.row}>
          <MdBadge size={22} className={styles.rowIcon} aria-hidden />
          <span>{t("documents")}</span>
        </div>
        <div className={styles.divider} />
        <div className={styles.row}>
          <MdAccountBalanceWallet size={22} className={styles.rowIcon} aria-hidden />
          <span>{t("deposit")}</span>
        </div>
      </div>
    </div>
  );
}
