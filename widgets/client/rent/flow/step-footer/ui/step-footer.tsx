"use client";

import type { ReactNode } from "react";
import {
  ProgressHeader,
  type ProgressHeaderStep,
} from "@/widgets/client/rent/shared/progress-header";
import styles from "./step-footer.module.scss";

export interface StepFooterProgress {
  steps: ProgressHeaderStep[];
  currentIndex: number;
}

export interface StepFooterProps {
  primaryLabel: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
  secondaryDisabled?: boolean;
  hint?: ReactNode;
  progress?: StepFooterProgress;
}

export function StepFooter({
  primaryLabel,
  onPrimary,
  primaryDisabled,
  primaryLoading,
  secondaryLabel,
  onSecondary,
  secondaryDisabled,
  hint,
  progress,
}: StepFooterProps) {
  return (
    <div className={styles.footer} data-step-footer-root>
      {hint ? <div className={styles.hint}>{hint}</div> : null}
      {progress && progress.steps.length > 0 ? (
        <div className={styles.progress}>
          <ProgressHeader
            steps={progress.steps}
            currentIndex={progress.currentIndex}
          />
        </div>
      ) : null}
      <button
        type="button"
        className={styles.primary}
        onClick={onPrimary}
        disabled={primaryDisabled || primaryLoading}
      >
        {primaryLoading ? "…" : primaryLabel}
      </button>
      {secondaryLabel && onSecondary ? (
        <button
          type="button"
          className={styles.secondary}
          onClick={onSecondary}
          disabled={secondaryDisabled}
        >
          {secondaryLabel}
        </button>
      ) : null}
    </div>
  );
}
