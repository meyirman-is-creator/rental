"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { ShieldCheck, CreditCard, Lock } from "lucide-react";
import styles from "./payment-content.module.scss";

const HIGHLIGHTS_ICONS = [ShieldCheck, CreditCard, Lock];

export function PaymentContent() {
  const t = useTranslations("clientTerms");
  const paragraphs = t.raw("payment.paragraphs") as string[];

  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <h2 className={styles.title}>{t("payment.headline")}</h2>
      </header>

      <div className={styles.highlightsRow}>
        {HIGHLIGHTS_ICONS.map((Icon, idx) => (
          <div key={idx} className={styles.highlight}>
            <span className={styles.highlightIcon} aria-hidden>
              <Icon size={18} strokeWidth={1.8} />
            </span>
          </div>
        ))}
      </div>

      <article className={styles.body}>
        {paragraphs.map((p, idx) => (
          <p key={idx} className={styles.paragraph}>
            {p}
          </p>
        ))}
      </article>
    </div>
  );
}
