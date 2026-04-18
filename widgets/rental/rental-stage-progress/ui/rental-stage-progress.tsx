"use client";

import { useAppSelector } from "@/shared/lib/hooks";
import {
  selectRentalStage,
  getStageIndex,
  getTotalStages,
  RENTAL_PIPELINE,
} from "@/entities/client/rental";
import styles from "./rental-stage-progress.module.scss";

export function RentalStageProgress() {
  const stage = useAppSelector(selectRentalStage);
  if (!stage) return null;

  const currentIdx = getStageIndex(stage);
  const total = getTotalStages();

  return (
    <div className={styles.progressWrapper}>
      <div className={styles.progressHeader}>
        <span className={styles.progressLabel}>
          {RENTAL_PIPELINE[currentIdx]?.labelKey
            .split(".")
            .pop()
            ?.replace(/([A-Z])/g, " $1")
            .trim() ?? ""}
        </span>
        <span className={styles.progressCounter}>
          {currentIdx + 1} / {total}
        </span>
      </div>
      <div className={styles.progressTrack}>
        <div
          className={styles.progressFill}
          style={{ width: `${((currentIdx + 1) / total) * 100}%` }}
        />
      </div>
      <div className={styles.stepsRow}>
        {RENTAL_PIPELINE.map((s, i) => (
          <div
            key={s.stage}
            className={`${styles.stepDot} ${
              i < currentIdx
                ? styles.stepDotCompleted
                : i === currentIdx
                  ? styles.stepDotActive
                  : ""
            }`}
          />
        ))}
      </div>
    </div>
  );
}
