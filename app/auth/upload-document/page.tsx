"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack, MdOutlinedFlag } from "react-icons/md";
import styles from "./page.module.scss";

const SITE_URL = "https://azvmotors.kz/";

type CitizenChoice = boolean | null;

export default function UploadDocumentCitizenshipPage() {
  const t = useTranslations("authUploadDocument");
  const router = useRouter();
  const [citizenRK, setCitizenRK] = useState<CitizenChoice>(null);

  const handleSelectYes = useCallback(() => {
    setCitizenRK((prev) => (prev === true ? null : true));
  }, []);

  const handleSelectNo = useCallback(() => {
    setCitizenRK((prev) => (prev === false ? null : false));
  }, []);

  const handleContinue = useCallback(() => {
    if (citizenRK === null) return;
    // Дальнейший шаг: загрузка документа и т.д.
    // router.push(citizenRK ? "/auth/upload-document/..." : "/auth/...");
  }, [citizenRK]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link href="/auth" className={styles.backLink} aria-label={t("back")}>
          <MdArrowBack size={26} />
        </Link>
      </header>

      <div className={styles.content}>
        <div className={styles.iconWrap} aria-hidden>
          <MdOutlinedFlag size={48} className={styles.icon} />
        </div>

        <h1 className={styles.headline}>{t("headline")}</h1>
        <p className={styles.subheadline}>{t("subheadline")}</p>

        <div className={styles.buttons}>
          <button
            type="button"
            className={`${styles.button} ${citizenRK === true ? styles.buttonPrimary : styles.buttonOutline}`}
            onClick={handleSelectYes}
          >
            {t("yesButton")}
          </button>
          <button
            type="button"
            className={`${styles.button} ${citizenRK === false ? styles.buttonPrimary : styles.buttonOutline}`}
            onClick={handleSelectNo}
          >
            {t("noButton")}
          </button>
        </div>

        {citizenRK !== null && (
          <button
            type="button"
            className={styles.continueBtn}
            onClick={handleContinue}
          >
            {t("continueButton")}
          </button>
        )}

        <a
          href={SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.siteLink}
        >
          {t("siteLink")}
        </a>
      </div>
    </div>
  );
}
