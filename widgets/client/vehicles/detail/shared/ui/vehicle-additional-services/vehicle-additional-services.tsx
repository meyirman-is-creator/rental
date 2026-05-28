"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import {
  MdPhone,
  MdLocalGasStation,
  MdLocalParking,
  MdInfoOutline,
  MdChevronRight,
} from "react-icons/md";
import { ClientMapOpenUserAgreement } from "@/features/client/contract/open-user-agreement";
import styles from "./vehicle-additional-services.module.scss";

const SUPPORT_PHONE = "+77027227583";

export function VehicleAdditionalServices() {
  const t = useTranslations("clientMap.additionalServices");
  const [agreementOpen, setAgreementOpen] = useState(false);

  return (
    <div className={styles.block}>
      <h5 className={styles.title}>{t("title")}</h5>
      <div className={styles.list}>
        <a href={`tel:${SUPPORT_PHONE}`} className={styles.row}>
          <MdPhone size={22} className={styles.rowIcon} aria-hidden />
          <span>{t("techSupport")}</span>
          <MdChevronRight size={22} className={styles.rowArrow} aria-hidden />
        </a>
        <div className={styles.divider} />
        <div className={styles.row}>
          <MdLocalGasStation size={22} className={styles.rowIcon} aria-hidden />
          <span>{t("fuelInfo")}</span>
        </div>
        <div className={styles.divider} />
        <div className={styles.row}>
          <MdLocalParking size={22} className={styles.rowIcon} aria-hidden />
          <span>{t("parking")}</span>
        </div>
        <div className={styles.divider} />
        <button
          type="button"
          className={styles.row}
          onClick={() => setAgreementOpen(true)}
          aria-label={t("userAgreement")}
        >
          <MdInfoOutline size={22} className={styles.rowIcon} aria-hidden />
          <span>{t("userAgreement")}</span>
          <MdChevronRight size={22} className={styles.rowArrow} aria-hidden />
        </button>
      </div>

      {agreementOpen && (
        <ClientMapOpenUserAgreement onClose={() => setAgreementOpen(false)} />
      )}
    </div>
  );
}
