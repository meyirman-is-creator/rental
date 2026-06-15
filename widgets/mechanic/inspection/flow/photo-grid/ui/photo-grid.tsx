"use client";

import { Camera, Plus } from "lucide-react";
import styles from "./photo-grid.module.scss";

interface PhotoGridProps {
  have: number;
  need: number;
  onCapture: () => void;
  capturing?: boolean;
  /** Главный CTA-текст («Сфотографировать» или «Добавить ещё»). */
  primaryLabel: string;
  /** Подпись на кнопке во время загрузки. */
  uploadingLabel: string;
}

// Сетка миниатюр заполненности (плюс кнопка добавления). Реальные
// миниатюры тут не показываем (источник — массивы на бэке, фронт счётчик
// читает из checklist), это «индикатор готовности» с CTA-плиткой.
export function PhotoGrid({
  have,
  need,
  onCapture,
  capturing,
  primaryLabel,
  uploadingLabel,
}: PhotoGridProps) {
  const total = Math.max(need, have);
  const cells: Array<"have" | "need"> = [];
  for (let i = 0; i < have; i++) cells.push("have");
  for (let i = have; i < total; i++) cells.push("need");

  return (
    <div className={styles.wrap}>
      <div className={styles.grid}>
        {cells.map((c, i) => (
          <div
            key={i}
            className={`${styles.cell} ${c === "have" ? styles.cellHave : styles.cellEmpty}`}
          />
        ))}
      </div>
      <button
        type="button"
        className={styles.cta}
        onClick={onCapture}
        disabled={capturing}
      >
        {have === 0 ? (
          <Camera size={20} aria-hidden />
        ) : (
          <Plus size={20} aria-hidden />
        )}
        <span>{capturing ? uploadingLabel : primaryLabel}</span>
      </button>
    </div>
  );
}
