"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Sparkles } from "lucide-react";
import styles from "./rules-card.module.scss";

interface Props {
  code: string;
  welcomeBonusAmount: number;
  welcomeBonusTtlDays: number;
}

export function RulesCard({
  code,
  welcomeBonusAmount,
  welcomeBonusTtlDays,
}: Props) {
  const t = useTranslations("clientReferral");

  return (
    <section className={styles.card}>
      <div className={styles.iconWrap} aria-hidden>
        <Sparkles size={18} strokeWidth={1.8} />
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{t("rules.title")}</h3>
        <p className={styles.text}>
          {t.rich("rules.body", {
            code: () => <strong className={styles.accent}>{code}</strong>,
            amount: () => (
              <strong className={styles.accent}>{welcomeBonusAmount}&nbsp;₸</strong>
            ),
            days: () => (
              <strong className={styles.accent}>
                {t("rules.daysValue", { days: welcomeBonusTtlDays })}
              </strong>
            ),
          })}
        </p>
      </div>
    </section>
  );
}
