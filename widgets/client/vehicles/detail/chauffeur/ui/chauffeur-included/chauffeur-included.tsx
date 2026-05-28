"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  MdLocalGasStation,
  MdLocalCarWash,
  MdSecurity,
  MdSupportAgent,
} from "react-icons/md";
import styles from "./chauffeur-included.module.scss";

export function ChauffeurIncluded() {
  const t = useTranslations("clientMap.chauffeur.included");
  return (
    <div className={styles.block}>
      <h4 className={styles.title}>{t("title")}</h4>
      <div className={styles.list}>
        <div className={styles.row}>
          <MdLocalGasStation size={22} className={styles.rowIcon} aria-hidden />
          <span>{t("fuel")}</span>
        </div>
        <div className={styles.row}>
          <MdLocalCarWash size={22} className={styles.rowIcon} aria-hidden />
          <span>{t("wash")}</span>
        </div>
        <div className={styles.row}>
          <MdSecurity size={22} className={styles.rowIcon} aria-hidden />
          <span>{t("insurance")}</span>
        </div>
        <div className={styles.row}>
          <MdSupportAgent size={22} className={styles.rowIcon} aria-hidden />
          <span>{t("support")}</span>
        </div>
      </div>
    </div>
  );
}
