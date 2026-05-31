"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Wrench } from "lucide-react";
import type { FleetInspection } from "@/entities/mechanic/vehicle";
import { durationMinutes } from "@/shared/lib/time";
import styles from "./inspection-progress.module.scss";

interface Props {
  inspection: FleetInspection;
}

const DEFAULT_MAX_MIN = 90;

export function InspectionProgress({ inspection }: Props) {
  const t = useTranslations("mechanicVehiclesList.card.inspection");

  // Стартовое значение берём с сервера (elapsedSeconds), но дальше тикаем сами,
  // чтобы прогресс рос без необходимости рефрешить fleet каждую минуту.
  const [elapsedMin, setElapsedMin] = useState<number>(() => {
    if (inspection.elapsedSeconds != null) {
      return Math.floor(inspection.elapsedSeconds / 60);
    }
    return durationMinutes(inspection.startedAt) ?? 0;
  });

  useEffect(() => {
    if (!inspection.startedAt) return;
    const tick = () => {
      const m = durationMinutes(inspection.startedAt);
      if (m != null) setElapsedMin(m);
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [inspection.startedAt]);

  const maxMin = inspection.maxSeconds
    ? Math.floor(inspection.maxSeconds / 60)
    : DEFAULT_MAX_MIN;
  const ratio = Math.min(elapsedMin / Math.max(maxMin, 1), 1);
  const overtime = elapsedMin > maxMin;

  const barTone = overtime
    ? styles.barOvertime
    : ratio > 0.7
      ? styles.barWarn
      : styles.barOk;

  return (
    <div className={styles.root}>
      <div className={styles.head}>
        <Wrench size={13} strokeWidth={2.2} aria-hidden className={styles.icon} />
        <span className={styles.text}>
          {t("progress", { min: elapsedMin, max: maxMin })}
        </span>
      </div>
      <div className={styles.barTrack}>
        <div
          className={`${styles.barFill} ${barTone}`}
          style={{ width: `${Math.round(ratio * 100)}%` }}
        />
      </div>
      {inspection.inspectorName ? (
        <div className={styles.inspector}>
          {t("inspector", { name: inspection.inspectorName })}
        </div>
      ) : null}
    </div>
  );
}
