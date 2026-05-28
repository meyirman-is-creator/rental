"use client";

import React from "react";
import { MdAdd, MdRemove } from "react-icons/md";
import { useTranslations } from "next-intl";
import styles from "./chauffeur-bodyguard.module.scss";

type Props = {
  enabled: boolean;
  onToggle: (next: boolean) => void;
  count: number;
  min: number;
  max: number;
  onCountChange: (next: number) => void;
};

export function ChauffeurBodyguard({
  enabled,
  onToggle,
  count,
  min,
  max,
  onCountChange,
}: Props) {
  const t = useTranslations("clientMap.chauffeur");
  return (
    <div className={styles.chauffeurCheckboxOuter}>
      <label className={styles.chauffeurCheckboxRow}>
        <input
          type="checkbox"
          className={styles.chauffeurCheckbox}
          checked={enabled}
          onChange={(e) => onToggle(e.target.checked)}
        />
        <span className={styles.chauffeurCheckboxLabel}>{t("bodyguardCheckbox")}</span>
      </label>
      {enabled && (
        <div className={styles.chauffeurBodyguardCountRow}>
          <span className={styles.chauffeurBodyguardCountLabel}>
            {t("bodyguardCountLabel")}
          </span>
          <div
            className={styles.chauffeurBodyguardStepper}
            role="group"
            aria-label={t("bodyguardCountLabel")}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={styles.chauffeurBodyguardStepBtn}
              onClick={() => onCountChange(count - 1)}
              disabled={count <= min}
              aria-label="−"
            >
              <MdRemove size={20} aria-hidden />
            </button>
            <span className={styles.chauffeurBodyguardCountNum}>{count}</span>
            <button
              type="button"
              className={styles.chauffeurBodyguardStepBtn}
              onClick={() => onCountChange(count + 1)}
              disabled={count >= max}
              aria-label="+"
            >
              <MdAdd size={20} aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
