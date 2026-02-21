"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack, MdOutlinedFlag } from "react-icons/md";
import { setCitizenKz } from "@/entities/client";
import styles from "./page.module.scss";

const SITE_URL = "https://azvmotors.kz/";

export default function UploadDocumentCitizenshipPage() {
  const t = useTranslations("authUploadDocument");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = useCallback(
    async (isCitizen: boolean) => {
      setError(null);
      setLoading(true);
      try {
        await setCitizenKz(isCitizen);
        router.push(`/auth/upload-document/informations?citizen=${isCitizen}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  const handleSelectYes = useCallback(() => handleSelect(true), [handleSelect]);
  const handleSelectNo = useCallback(() => handleSelect(false), [handleSelect]);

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

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.buttons}>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonPrimary}`}
            onClick={handleSelectYes}
            disabled={loading}
          >
            {loading ? "…" : t("yesButton")}
          </button>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonOutline}`}
            onClick={handleSelectNo}
            disabled={loading}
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
