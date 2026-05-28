"use client";

import React from "react";
import { MdAdd, MdRemove } from "react-icons/md";
import { useTranslations } from "next-intl";
import type { ChauffeurBillKind } from "../../model/chauffeur.types";
import styles from "./chauffeur-time-selector.module.scss";

type Props = {
  kind: ChauffeurBillKind;
  units: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
};

function pluralHours(n: number, t: ReturnType<typeof useTranslations>) {
  if (n === 1) return t("hours_one");
  if (n >= 2 && n <= 4) return t("hours_few");
  return t("hours_many");
}

export function ChauffeurTimeSelector({ kind, units, min, max, onChange }: Props) {
  const tCalc = useTranslations("clientMap.calcTrip");
  const tCh = useTranslations("clientMap.chauffeur");
  const dec = () => onChange(Math.max(min, units - 1));
  const inc = () => onChange(Math.min(max, units + 1));
  const label =
    kind === "hourly" ? pluralHours(units, tCalc) : tCh("period12h");

  return (
    <div className={styles.timeSelector}>
      <button
        type="button"
        className={styles.timeBtn}
        onClick={dec}
        disabled={units <= min}
        aria-label="−"
      >
        <MdRemove size={24} aria-hidden />
      </button>
      <div className={styles.timeValue}>
        <span className={styles.timeNum}>{units}</span>
        <span className={styles.timeUnit}>{label}</span>
      </div>
      <button
        type="button"
        className={styles.timeBtn}
        onClick={inc}
        disabled={units >= max}
        aria-label="+"
      >
        <MdAdd size={24} aria-hidden />
      </button>
    </div>
  );
}
