"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Gift } from "lucide-react";
import { ShareCodeActions } from "@/features/client/referral/share-code";
import styles from "./code-card.module.scss";

interface Props {
  code: string;
  shareUrl: string;
  shareText: string;
}

export function CodeCard({ code, shareUrl, shareText }: Props) {
  const t = useTranslations("clientReferral");

  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <span className={styles.eyebrow}>
          <Gift size={14} strokeWidth={2} aria-hidden />
          {t("code.eyebrow")}
        </span>
        <h2 className={styles.title}>{t("code.title")}</h2>
      </div>
      <div className={styles.codeBox} aria-label={t("code.ariaLabel")}>
        <span className={styles.codeText}>{code || "—"}</span>
      </div>
      <ShareCodeActions code={code} shareUrl={shareUrl} shareText={shareText} />
    </section>
  );
}
