"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Users } from "lucide-react";
import styles from "./empty-state.module.scss";

export function ReferralEmptyState() {
  const t = useTranslations("clientReferral");

  return (
    <section className={styles.wrap}>
      <div className={styles.icon} aria-hidden>
        <Users size={28} strokeWidth={1.6} />
      </div>
      <h3 className={styles.title}>{t("empty.title")}</h3>
      <p className={styles.text}>{t("empty.hint")}</p>
    </section>
  );
}
