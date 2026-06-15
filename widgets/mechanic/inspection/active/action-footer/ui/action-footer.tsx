"use client";

import type { ReactNode } from "react";
import styles from "./action-footer.module.scss";

export interface ActionFooterProgress {
  label: string;
  current: number;
  total: number;
}

export interface ActionFooterProps {
  primaryLabel: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
  /** Доп. блок над кнопкой: подсказка, ошибка. */
  hint?: ReactNode;
  /** Фазовый прогресс (1/6 — 6/6, 1/5 — 5/5). */
  progress?: ActionFooterProgress | null;
}

// Дубль `widgets/mechanic/inspection/flow/step-footer` под active-страницу.
// Структура та же: hint (опц.) → ProgressHeader (опц., дублированный
// инлайном) → primary 52px #1a1a1a. На active-странице это последний
// блок основного flow — sticky-низа здесь нет (общий padding-bottom
// корневой страницы клиренсит MechanicBottomNav).
export function ActionFooter({
  primaryLabel,
  onPrimary,
  primaryDisabled,
  primaryLoading,
  hint,
  progress,
}: ActionFooterProps) {
  return (
    <div className={styles.footer}>
      {hint ? <div className={styles.hint}>{hint}</div> : null}
      {progress && progress.total > 0 ? (
        <div className={styles.progress}>
          <div className={styles.progressRow}>
            <span className={styles.progressLabel}>{progress.label}</span>
            <span className={styles.progressCounter}>
              {progress.current} / {progress.total}
            </span>
          </div>
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{
                width: `${pct(progress.current, progress.total)}%`,
              }}
            />
          </div>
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
    </div>
  );
}

function pct(current: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, (current / total) * 100));
}
