"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import styles from "./guarantor-hero.module.scss";

interface GuarantorHeroProps {
  eyebrow: string;
  primary: string;
  secondary: string;
}

export function GuarantorHero({ eyebrow, primary, secondary }: GuarantorHeroProps) {
  return (
    <div className={styles.card}>
      <div className={styles.glow} aria-hidden />
      <span className={styles.iconBox} aria-hidden>
        <ShieldCheck size={20} strokeWidth={1.8} />
      </span>
      <div className={styles.body}>
        <div className={styles.eyebrow}>{eyebrow}</div>
        <div className={styles.primary}>{primary}</div>
        <div className={styles.secondary}>{secondary}</div>
      </div>
    </div>
  );
}
