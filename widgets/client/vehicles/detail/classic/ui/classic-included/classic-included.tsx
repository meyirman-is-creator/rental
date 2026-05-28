"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { MdAccessTime, MdLocalGasStation } from "react-icons/md";
import type { ClassicTariff } from "../../model/classic.types";
import styles from "./classic-included.module.scss";

type Props = { tariff: ClassicTariff };

export function ClassicIncluded({ tariff }: Props) {
  const t = useTranslations("clientMap.tariffIncluded");
  if (tariff === "minute") return null;
  return (
    <div className={styles.block}>
      <div className={styles.header}>
        <h4 className={styles.title}>{t("title")}</h4>
      </div>
      <div className={styles.list}>
        <div className={styles.row}>
          <MdAccessTime size={22} className={styles.rowIcon} aria-hidden />
          <span>{tariff === "hour" ? t("minRentalHour") : t("minRentalDay")}</span>
        </div>
        <div className={styles.row}>
          <MdLocalGasStation size={22} className={styles.rowIcon} aria-hidden />
          <span>{t("fuelNotIncluded")}</span>
        </div>
      </div>
    </div>
  );
}
