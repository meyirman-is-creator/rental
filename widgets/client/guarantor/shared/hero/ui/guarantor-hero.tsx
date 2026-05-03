"use client";

import React from "react";
import { MdShield } from "react-icons/md";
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
        <MdShield size={22} />
      </span>
      <div className={styles.body}>
        <div className={styles.eyebrow}>{eyebrow}</div>
        <div className={styles.primary}>{primary}</div>
        <div className={styles.secondary}>{secondary}</div>
      </div>
    </div>
  );
}
