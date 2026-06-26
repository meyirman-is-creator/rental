"use client";

import type { ReactNode } from "react";
import styles from "./action-footer.module.scss";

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
}: ActionFooterProps) {
  return (
    <div className={styles.footer}>
      {hint ? <div className={styles.hint}>{hint}</div> : null}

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
