"use client";

import { type ReactNode } from "react";
import { useAppSelector } from "@/shared/lib/hooks";
import {
  selectRentalLoading,
  selectRentalStage,
  getStageConfig,
  getStageIndexInPhase,
  getTotalStagesInPhase,
  RentalStage,
} from "@/entities/client/rental";
import { useRentalGuard } from "@/entities/client/rental/hooks/useRentalGuard";
import { useRentalNavigation } from "@/entities/client/rental/hooks/useRentalNavigation";
import styles from "./rental-stage-wrapper.module.scss";

/** Подписи этапов на русском (по labelKey). */
const STAGE_LABELS_RU: Record<string, string> = {
  "rental.stages.booking": "Бронирование",
  "rental.stages.contractSign": "Подписание договора",
  "rental.stages.selfieExterior": "Селфи и фото кузова",
  "rental.stages.interiorPhotos": "Фото салона",
  "rental.stages.acceptanceAct": "Подписание акта приёма-передачи",
  "rental.stages.activeRental": "Аренда",
  "rental.stages.returnSelfieInterior": "Селфи и фото салона",
  "rental.stages.returnExterior": "Фото кузова",
  "rental.stages.returnAct": "Подписание акта возврата",
  "rental.stages.ratingAndFinish": "Оценка и завершение",
};

interface RentalStageWrapperProps {
  expectedStage: RentalStage;
  children: ReactNode;
  nextLabel?: string;
  hideNext?: boolean;
  disableNext?: boolean;
  onBeforeNext?: () => Promise<boolean> | boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export function RentalStageWrapper({
  expectedStage,
  children,
  nextLabel = "Далее",
  hideNext = false,
  disableNext = false,
  onBeforeNext,
  secondaryLabel,
  onSecondary,
}: RentalStageWrapperProps) {
  const { isCorrectStage } = useRentalGuard(expectedStage);
  const { goToNextStage } = useRentalNavigation();
  const loading = useAppSelector(selectRentalLoading);
  const stage = useAppSelector(selectRentalStage);

  const config = stage ? getStageConfig(stage) : null;
  const phase = config?.phase ?? "before";
  const currentIdxInPhase = stage ? getStageIndexInPhase(stage) : 0;
  const totalInPhase = getTotalStagesInPhase(phase);
  const labelRu = config ? STAGE_LABELS_RU[config.labelKey] ?? config.labelKey : "";

  if (!isCorrectStage) {
    return (
      <div className={styles.loadingOverlay}>
        <div className={styles.spinner} />
      </div>
    );
  }

  const handleNext = async () => {
    if (onBeforeNext) {
      const ok = await onBeforeNext();
      if (!ok) return;
    }
    await goToNextStage();
  };

  return (
    <div className={styles.stageWrapper}>
      <div className={styles.stageContent}>{children}</div>

      <div className={styles.stageFooter}>
        {/* Progress bar */}
        <div className={styles.progressSection}>
          <div className={styles.progressHeader}>
            <span className={styles.progressLabel}>{labelRu}</span>
            <span className={styles.progressCounter}>
              {currentIdxInPhase + 1} / {totalInPhase}
            </span>
          </div>
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${((currentIdxInPhase + 1) / totalInPhase) * 100}%` }}
            />
          </div>
        </div>

        {/* Buttons */}
        {!hideNext && (
          <button
            className={styles.nextButton}
            onClick={handleNext}
            disabled={loading || disableNext}
          >
            {loading ? "..." : nextLabel}
          </button>
        )}
        {secondaryLabel && onSecondary && (
          <button
            className={styles.secondaryButton}
            onClick={onSecondary}
          >
            {secondaryLabel}
          </button>
        )}
      </div>
    </div>
  );
}
