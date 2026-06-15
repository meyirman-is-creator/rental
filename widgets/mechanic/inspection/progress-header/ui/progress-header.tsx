"use client";

import styles from "./progress-header.module.scss";

export interface ProgressHeaderProps {
  /** Подпись текущего шага, например «Селфи механика». */
  label: string;
  /** Номер шага начиная с 1. */
  current: number;
  total: number;
}

// Шапка прогресса степпера — повторяет стиль из AZV Rental (standalone):
// подпись слева (13px / 600), счётчик справа (12px / 500, tabular-nums),
// под ними полоса 4px с заливкой #1a1a1a по треку #e8e8e8.
export function ProgressHeader({ label, current, total }: ProgressHeaderProps) {
  const pct = Math.min(100, Math.max(0, (current / total) * 100));
  return (
    <div className={styles.wrap}>
      <div className={styles.row}>
        <span className={styles.label}>{label}</span>
        <span className={styles.counter}>
          {current} / {total}
        </span>
      </div>
      <div className={styles.track}>
        <div className={styles.fill} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
