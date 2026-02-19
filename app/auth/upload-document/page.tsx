"use client";

import React, { useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack, MdOutlinedFlag } from "react-icons/md";
import styles from "./page.module.scss";

const SITE_URL = "https://azvmotors.kz/";

export default function UploadDocumentCitizenshipPage() {
  const t = useTranslations("authUploadDocument");
  const router = useRouter();

  const handleSelectYes = useCallback(() => {
    router.push("/auth/upload-document/photo?citizen=true");
  }, [router]);

  const handleSelectNo = useCallback(() => {
    router.push("/auth/upload-document/photo?citizen=false");
  }, [router]);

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
            className={`${styles.button} ${styles.buttonPrimary}`}
            onClick={handleSelectYes}
          >
            {t("yesButton")}
          </button>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonOutline}`}
            onClick={handleSelectNo}
          >
            {t("noButton")}
          </button>
        </div>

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
