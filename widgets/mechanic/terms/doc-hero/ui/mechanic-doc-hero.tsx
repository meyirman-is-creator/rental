"use client";

import React, { type ReactNode } from "react";
import styles from "./mechanic-doc-hero.module.scss";

interface MechanicTermsDocHeroProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
}

export function MechanicTermsDocHero({
  icon,
  title,
  subtitle,
}: MechanicTermsDocHeroProps) {
  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <div className={styles.icon} aria-hidden>
          {icon}
        </div>
        <div className={styles.text}>
          <div className={styles.title}>{title}</div>
          <div className={styles.subtitle}>{subtitle}</div>
        </div>
      </div>
    </div>
  );
}
