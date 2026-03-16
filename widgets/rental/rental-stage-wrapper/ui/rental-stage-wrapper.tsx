"use client";

import { type ReactNode } from "react";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectRentalLoading, RentalStage } from "@/entities/rental";
import { useRentalGuard } from "@/entities/rental/hooks/useRentalGuard";
import { useRentalNavigation } from "@/entities/rental/hooks/useRentalNavigation";
import styles from "./rental-stage-wrapper.module.scss";

interface RentalStageWrapperProps {
  expectedStage: RentalStage;
  children: ReactNode;
  nextLabel?: string;
  hideNext?: boolean;
  disableNext?: boolean;
  onBeforeNext?: () => Promise<boolean> | boolean;
}

export function RentalStageWrapper({
  expectedStage,
  children,
  nextLabel = "Далее",
  hideNext = false,
  disableNext = false,
  onBeforeNext,
}: RentalStageWrapperProps) {
  const { isCorrectStage } = useRentalGuard(expectedStage);
  const { goToNextStage } = useRentalNavigation();
  const loading = useAppSelector(selectRentalLoading);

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
      {!hideNext && (
        <div className={styles.stageFooter}>
          <button
            className={styles.nextButton}
            onClick={handleNext}
            disabled={loading || disableNext}
          >
            {loading ? "..." : nextLabel}
          </button>
        </div>
      )}
    </div>
  );
}
