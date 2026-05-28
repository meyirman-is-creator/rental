"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  MdLocationOn,
  MdLocalShipping,
  MdChevronRight,
} from "react-icons/md";
import type { Car } from "@/entities/client/vehicle";
import styles from "./classic-action-links.module.scss";

type Props = { car: Car };

export function ClassicActionLinks({ car }: Props) {
  const t = useTranslations("clientMap.actions");
  return (
    <div className={styles.actionLinks}>
      <a
        className={styles.actionLink}
        href={`https://2gis.kz/almaty/geo/${car.longitude},${car.latitude}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <MdLocationOn size={22} className={styles.actionLinkIcon} aria-hidden />
        <span className={styles.actionLinkText}>{t("carLocation")}</span>
        <MdChevronRight size={22} className={styles.actionLinkArrow} aria-hidden />
      </a>
      <div className={styles.actionLinkDivider} />
      <button type="button" className={styles.actionLink}>
        <MdLocalShipping size={22} className={styles.actionLinkIcon} aria-hidden />
        <span className={styles.actionLinkText}>{t("orderDelivery")}</span>
        <MdChevronRight size={22} className={styles.actionLinkArrow} aria-hidden />
      </button>
    </div>
  );
}
