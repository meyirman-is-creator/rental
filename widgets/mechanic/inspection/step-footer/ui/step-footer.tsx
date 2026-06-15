"use client";

import type { ReactNode } from "react";
import styles from "./step-footer.module.scss";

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
}

// Футер шага: hint сверху, primary-кнопка #1a1a1a, под ней опциональная
// secondary (белая с бордером). Безопасная зона снизу — env(safe-area).
export function StepFooter({
  primaryLabel,
  onPrimary,
  primaryDisabled,
  primaryLoading,
  secondaryLabel,
  onSecondary,
  secondaryDisabled,
  hint,
}: StepFooterProps) {
  return (
    <div className={styles.footer}>
      {hint ? <div className={styles.hint}>{hint}</div> : null}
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
