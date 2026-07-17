import React from "react";
import styles from "./hero-speed-widget.module.scss";

// Крупная цифра скорости + подпись КМ/Ч + бейдж «ТОП: N км/ч». Данные
// приходят как есть с бэка; фронт не считает — только форматирует.
// Промпт: currentSpeed=0 после аренды — норма, показываем ноль, но
// бейдж top всегда несёт реальный максимум.

export interface HeroSpeedWidgetProps {
  currentKmh: number;
  topKmh: number;
  labelUnit: string;      // "КМ/Ч"
  labelTopPrefix: string; // "ТОП"
}

export function HeroSpeedWidget({
  currentKmh,
  topKmh,
  labelUnit,
  labelTopPrefix,
}: HeroSpeedWidgetProps) {
  return (
    <div className={styles.wrap}>
      <div className={styles.hero}>
        <span className={styles.value}>{Math.round(currentKmh)}</span>
        <span className={styles.unit}>{labelUnit}</span>
      </div>
      <div className={styles.badge}>
        <span className={styles.badgeLabel}>{labelTopPrefix}</span>
        <span className={styles.badgeValue}>{Math.round(topKmh)}</span>
        <span className={styles.badgeUnit}>км/ч</span>
      </div>
    </div>
  );
}
