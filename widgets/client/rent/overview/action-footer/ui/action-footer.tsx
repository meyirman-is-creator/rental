"use client";

import type { ReactNode } from "react";
import {
  ProgressHeader,
  type ProgressHeaderStep,
} from "@/widgets/client/rent/shared/progress-header";
import styles from "./action-footer.module.scss";

export interface ActionFooterProgress {
  /** Все шаги текущей фазы в порядке исполнения. */
  steps: ProgressHeaderStep[];
  /** 0-based индекс текущего шага в `steps`. */
  currentIndex: number;
}

export interface ActionFooterProps {
  primaryLabel: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
  /** Вторичная кнопка (например, «Отменить»). null — скрыта. */
  secondaryLabel?: string;
  onSecondary?: () => void;
  secondaryDisabled?: boolean;
  /** Доп. блок над кнопками: подсказка, ошибка. */
  hint?: ReactNode;
  /**
   * Чек-лист фазы. Рендерится тем же `ProgressHeader`, что в /flow, чтобы
   * клиент видел все этапы старта аренды и свою позицию ещё до входа
   * в pipeline.
   */
  progress?: ActionFooterProgress | null;
}

// Дубль механиковского ActionFooter — sticky-низ карточки аренды.
// Имеет primary CTA (Забрать машину) и опциональный secondary
// (Отменить). У механика secondary не было; добавлен здесь, потому
// что отмена брони — частый сценарий.
export function ActionFooter({
  primaryLabel,
  onPrimary,
  primaryDisabled,
  primaryLoading,
  secondaryLabel,
  onSecondary,
  secondaryDisabled,
  hint,
  progress,
}: ActionFooterProps) {
  return (
    <div className={styles.footer}>
      {hint ? <div className={styles.hint}>{hint}</div> : null}

      {progress && progress.steps.length > 0 ? (
        <div className={styles.progress}>
          <ProgressHeader
            steps={progress.steps}
            currentIndex={progress.currentIndex}
          />
        </div>
      ) : null}

      <div className={styles.row}>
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
        <button
          type="button"
          className={styles.primary}
          onClick={onPrimary}
          disabled={primaryDisabled || primaryLoading}
        >
          {primaryLoading ? "…" : primaryLabel}
        </button>
      </div>
    </div>
  );
}
