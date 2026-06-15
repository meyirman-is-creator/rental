"use client";

import type { ReactNode } from "react";
import { ProgressHeader } from "@/widgets/mechanic/inspection/flow/progress-header/ui/progress-header";
import styles from "./step-footer.module.scss";

export interface StepFooterProgress {
  label: string;
  current: number;
  total: number;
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
   * Фазовый прогресс. Рендерится прямо над primary-кнопкой —
   * специально, чтобы пользователь видел и «на каком шаге», и сразу
   * кнопку действия в одном фокусе внимания (см. дизайн в макете).
   */
  progress?: StepFooterProgress;
}

// Футер шага: hint сверху, ProgressHeader, primary-кнопка #1a1a1a,
// под ней опциональная secondary (белая с бордером). Безопасная зона
// снизу — env(safe-area).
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
    <div className={styles.footer}>
      {hint ? <div className={styles.hint}>{hint}</div> : null}
      {progress && progress.total > 0 ? (
        <div className={styles.progress}>
          <ProgressHeader
            label={progress.label}
            current={progress.current}
            total={progress.total}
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
