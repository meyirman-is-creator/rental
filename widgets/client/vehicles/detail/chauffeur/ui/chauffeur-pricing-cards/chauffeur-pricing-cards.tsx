"use client";

import React from "react";
import { cn } from "@/shared/lib/utils";
import styles from "./chauffeur-pricing-cards.module.scss";

export type ChauffeurPricingRow = {
  label: string;
  amount: string;
  total?: boolean;
};

type Props = { rows: ChauffeurPricingRow[] };

export function ChauffeurPricingCards({ rows }: Props) {
  return (
    <div className={styles.chauffeurPricingCards}>
      {rows.map((r, i) => (
        <div
          key={`${r.label}-${i}`}
          className={cn(styles.chauffeurPricingCard, r.total && styles.chauffeurPricingCardTotal)}
        >
          <span className={styles.chauffeurPricingCardLabel}>{r.label}</span>
          <span className={styles.chauffeurPricingCardAmount}>{r.amount}</span>
        </div>
      ))}
    </div>
  );
}

