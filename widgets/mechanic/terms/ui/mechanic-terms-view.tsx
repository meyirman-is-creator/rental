"use client";

import { useTranslations } from "next-intl";
import styles from "./mechanic-terms-view.module.scss";

export function MechanicTermsView() {
  const t = useTranslations("mechanicTerms");

  return (
    <article className={styles.wrapper}>
      <h2 className={styles.heading}>{t("title")}</h2>
      <p className={styles.paragraph}>—</p>
    </article>
  );
}
