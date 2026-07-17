import React from "react";
import { Car, Fuel, Gauge, Zap } from "lucide-react";
import styles from "./specs-row-widget.module.scss";

// Четыре компактные карточки в ряд: автомобиль, двигатель, мощность, 0-100.
// Без разъяснений/юнитов на плашке — визуально плотная сетка, всё в одну
// строку 4 колонки. Значения приходят готовыми с бэка (даже 0-100 в
// секундах — фронт только форматирует ".0").

export interface SpecsRowWidgetProps {
  model: string;
  engine: string;         // "3.0L"
  horsePower: number;
  zeroToHundredSec: number;
  labels: {
    vehicle: string;
    engine: string;
    power: string;
    zeroToHundred: string;
  };
}

function formatSec(sec: number): string {
  return sec.toFixed(1).replace(".", ",");
}

export function SpecsRowWidget({
  model,
  engine,
  horsePower,
  zeroToHundredSec,
  labels,
}: SpecsRowWidgetProps) {
  return (
    <div className={styles.row}>
      <div className={styles.cell}>
        <Car size={22} strokeWidth={2} aria-hidden />
        <div className={styles.cellText}>
          <div className={styles.cellLabel}>{labels.vehicle}</div>
          <div className={styles.cellValue}>{model}</div>
        </div>
      </div>

      <div className={styles.cell}>
        <Fuel size={22} strokeWidth={2} aria-hidden />
        <div className={styles.cellText}>
          <div className={styles.cellLabel}>{labels.engine}</div>
          <div className={styles.cellValue}>{engine}</div>
        </div>
      </div>

      <div className={styles.cell}>
        <Zap size={22} strokeWidth={2} aria-hidden />
        <div className={styles.cellText}>
          <div className={styles.cellLabel}>{labels.power}</div>
          <div className={styles.cellValue}>
            {horsePower} <span className={styles.cellUnit}>л.с.</span>
          </div>
        </div>
      </div>

      <div className={styles.cell}>
        <Gauge size={22} strokeWidth={2} aria-hidden />
        <div className={styles.cellText}>
          <div className={styles.cellLabel}>{labels.zeroToHundred}</div>
          <div className={styles.cellValue}>
            {formatSec(zeroToHundredSec)}
            <span className={styles.cellUnit}>с</span>
          </div>
        </div>
      </div>
    </div>
  );
}
