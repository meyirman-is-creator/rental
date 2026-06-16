"use client";

import styles from "./exterior-step-skeleton.module.scss";

// Скелетон под `ExteriorStep`. Повторяет вертикальный порядок:
// header (title + 2 строки desc) → carCard (1:1.3 плашка + 6 круглых
// кругов-слотов в тех же координатах, что реальные кнопки) → блок
// «damages» (заголовок + счётчик + ряд 6 квадратиков). Размеры
// совпадают с .module.scss экстерьера, чтобы при подмене не дёргался
// layout.
export function ExteriorStepSkeleton() {
  return (
    <div className={styles.body}>
      <header className={styles.header}>
        <div className={`${styles.bone} ${styles.title}`} />
        <div className={`${styles.bone} ${styles.desc}`} />
      </header>

      <div className={styles.carCard}>
        <div className={`${styles.bone} ${styles.carImg}`} />
        {[
          { left: "50%", top: "8%" },
          { left: "12%", top: "30%" },
          { left: "88%", top: "30%" },
          { left: "12%", top: "70%" },
          { left: "88%", top: "70%" },
          { left: "50%", top: "92%" },
        ].map((slot, i) => (
          <div
            key={i}
            className={`${styles.bone} ${styles.slot}`}
            style={{ left: slot.left, top: slot.top }}
            aria-hidden
          />
        ))}
      </div>

      <div className={styles.damages}>
        <div className={styles.damagesHead}>
          <div className={styles.damagesText}>
            <div className={`${styles.bone} ${styles.damagesTitle}`} />
            <div className={`${styles.bone} ${styles.damagesHint}`} />
          </div>
          <div className={`${styles.bone} ${styles.damagesCounter}`} />
        </div>
        <div className={styles.damagesRow}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={`${styles.bone} ${styles.damageCell}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
