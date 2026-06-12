"use client";

import React from "react";
import { useTranslations } from "next-intl";
import styles from "./chauffeur-content.module.scss";

type Props = { children: React.ReactNode };

export function ChauffeurContent({ children }: Props) {
  const t = useTranslations("clientMap.chauffeur");
  return (
    <div className={styles.chauffeurContent}>
      <h4 className={styles.title}>{t("calcTitle")}</h4>
      <p className={styles.hint}>{t("calcHint")}</p>
      {children}
    </div>
  );
}
