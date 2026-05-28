"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/utils";
import type { DriverView } from "../../../model/detail.types";
import styles from "./driver-mode-toggle.module.scss";

type Props = {
  value: DriverView;
  onChange: (next: DriverView) => void;
};

export function DriverModeToggle({ value, onChange }: Props) {
  const t = useTranslations("clientMap.driverMode");
  const items: { id: DriverView; label: string }[] = [
    { id: "classic", label: t("classic") },
    { id: "chauffeur", label: t("chauffeur") },
  ];
  return (
    <div className={styles.driverModeToggle} role="tablist">
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          role="tab"
          aria-selected={value === it.id}
          className={cn(
            styles.driverModeBtn,
            value === it.id && styles.driverModeBtnActive
          )}
          onClick={() => onChange(it.id)}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}
