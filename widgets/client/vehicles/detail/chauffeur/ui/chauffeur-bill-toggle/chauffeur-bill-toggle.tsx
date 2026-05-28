"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/utils";
import type { ChauffeurBillKind } from "../../model/chauffeur.types";
import styles from "./chauffeur-bill-toggle.module.scss";

type Props = {
  value: ChauffeurBillKind;
  onChange: (next: ChauffeurBillKind) => void;
  hourlyPrice: string;
  twelveHPrice: string;
};

export function ChauffeurBillToggle({ value, onChange, hourlyPrice, twelveHPrice }: Props) {
  const t = useTranslations("clientMap.chauffeur");
  return (
    <div className={styles.toggle} role="tablist">
      <button
        type="button"
        role="tab"
        aria-selected={value === "hourly"}
        className={cn(styles.tab, value === "hourly" && styles.tabActive)}
        onClick={() => onChange("hourly")}
      >
        <span className={styles.tabLabel}>{t("billHourly")}</span>
        <span className={styles.tabPrice}>{hourlyPrice}</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={value === "12h"}
        className={cn(styles.tab, value === "12h" && styles.tabActive)}
        onClick={() => onChange("12h")}
      >
        <span className={styles.tabLabel}>{t("bill12h")}</span>
        <span className={styles.tabPrice}>{twelveHPrice}</span>
      </button>
    </div>
  );
}
