"use client";

import type { ReactNode } from "react";
import {
  ProgressHeader,
  type ProgressHeaderStep,
} from "@/widgets/mechanic/inspection/flow/progress-header/ui/progress-header";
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
  /** Доп. блок над кнопкой: подсказка, ошибка. */
  hint?: ReactNode;
  /**
   * Чек-лист фазы. Рендерится ровно так же, как в StepFooter — общий
   * `ProgressHeader`, чтобы механик видел все этапы осмотра и свою
   * позицию ещё до входа в /flow.
   */
  progress?: ActionFooterProgress | null;
}

// Дубль `widgets/mechanic/inspection/flow/step-footer` под active-страницу.
// Структура та же: hint (опц.) → ProgressHeader (опц.) → primary 52px.
// На active-странице это последний блок основного flow — sticky-низа
// здесь нет (общий padding-bottom корневой страницы клиренсит
// MechanicBottomNav).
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
    </div>
  );
}
