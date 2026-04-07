"use client";

import { useTranslations } from "next-intl";
import styles from "./choose-citizenship-form.module.scss";

export interface ChooseCitizenshipFormProps {
  loading: boolean;
  error: string | null;
  onSelectYes: () => void;
  onSelectNo: () => void;
}

export function ChooseCitizenshipForm({
  loading,
  error,
  onSelectYes,
  onSelectNo,
}: ChooseCitizenshipFormProps) {
  const t = useTranslations("authUploadDocument");

  return (
    <>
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
          onClick={onSelectYes}
          disabled={loading}
        >
          {loading ? "…" : t("yesButton")}
        </button>
        <button
          type="button"
          className={`${styles.button} ${styles.buttonOutline}`}
          onClick={onSelectNo}
          disabled={loading}
        >
          {t("noButton")}
        </button>
      </div>
    </>
  );
}
