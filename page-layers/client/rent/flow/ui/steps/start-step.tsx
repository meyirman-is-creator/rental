"use client";

import { useTranslations } from "next-intl";
import type { StepProps } from "../../model/step-registry";
import styles from "./step.module.scss";

// Safety-fallback: появляется только если auto-start через подпись
// appendix_7_1 не сработал (preconditions не выполнились, гонка и т.д.).
// Обычная пользовательская траектория его не видит.
export function StartStep({ onContinue }: StepProps) {
  const t = useTranslations("clientRentFlow");
  return (
    <div className={styles.wrap}>
      <header>
        <h1 className={styles.title}>{t("start.title")}</h1>
        <p className={styles.desc}>{t("start.desc")}</p>
      </header>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.primary}
          onClick={onContinue}
        >
          {t("start.cta")}
        </button>
      </div>
    </div>
  );
}
