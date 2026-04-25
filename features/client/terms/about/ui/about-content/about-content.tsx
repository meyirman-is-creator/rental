"use client";

import React from "react";
import { useTranslations } from "next-intl";
import styles from "./about-content.module.scss";

interface AboutStat {
  value: string;
  label: string;
}

interface AboutItem {
  title: string;
  description: string;
}

export function AboutContent() {
  const t = useTranslations("clientTerms");

  const stats = t.raw("about.stats") as AboutStat[];
  const features = t.raw("about.features.items") as AboutItem[];
  const values = t.raw("about.values.items") as AboutItem[];

  return (
    <div className={styles.wrap}>
      <section className={styles.hero}>
        <span className={styles.heroGlow} aria-hidden />
        <span className={styles.badge}>{t("about.badge")}</span>
        <h2 className={styles.heroTitle}>{t("about.mainTitle")}</h2>
        <p className={styles.heroDescription}>{t("about.description")}</p>
      </section>

      <section className={styles.statsGrid}>
        {stats.map((s, idx) => (
          <div key={`${s.label}-${idx}`} className={styles.statCard}>
            <div className={styles.statValue}>{s.value}</div>
            <div className={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>{t("about.features.title")}</h3>
        <div className={styles.itemGroup}>
          {features.map((it, idx) => (
            <div key={`f-${idx}`} className={styles.itemCard}>
              <div className={styles.itemTitle}>{it.title}</div>
              <div className={styles.itemDescription}>{it.description}</div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>{t("about.values.title")}</h3>
        <div className={styles.itemGroup}>
          {values.map((it, idx) => (
            <div key={`v-${idx}`} className={styles.itemCard}>
              <div className={styles.itemTitle}>{it.title}</div>
              <div className={styles.itemDescription}>{it.description}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
