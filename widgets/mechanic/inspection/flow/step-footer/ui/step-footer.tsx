"use client";

import type { ReactNode } from "react";
import {
  ProgressHeader,
  type ProgressHeaderStep,
} from "@/widgets/mechanic/inspection/flow/progress-header/ui/progress-header";
import styles from "./step-footer.module.scss";

export interface StepFooterProgress {
  /** Все шаги текущей фазы в порядке исполнения. */
  steps: ProgressHeaderStep[];
  /** 0-based индекс текущего шага в `steps`. */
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
  /** Доп. блок над кнопками: подсказка, ошибка, телеметрия. */
  hint?: ReactNode;
  /**
   * Чек-лист фазы. Рендерится прямо над primary-кнопкой —
   * специально, чтобы пользователь видел и «где он в потоке», и
   * сразу кнопку действия в одном фокусе внимания.
   */
  progress?: StepFooterProgress;
}

// Футер шага: hint сверху, ProgressHeader (вертикальный мини-чек-лист
// всей фазы), primary-кнопка на `--accent`, под ней опциональная
// secondary. Sticky к нижнему краю экрана (см. .module.scss).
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
