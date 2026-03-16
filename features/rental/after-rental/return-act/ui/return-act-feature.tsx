"use client";

import { useState } from "react";
import {
  MdAssignmentReturn,
  MdCheckCircle,
  MdCameraAlt,
  MdPerson,
} from "react-icons/md";
import styles from "./return-act-feature.module.scss";

export function ReturnActFeature() {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className={styles.returnAct}>
      <div className={styles.docPreview}>
        <div className={styles.docIcon}>
          <MdAssignmentReturn size={32} />
        </div>
        <h2 className={styles.docTitle}>Акт возврата</h2>
        <p className={styles.docDesc}>
          Подтвердите возврат автомобиля. Все фотографии при возврате должны быть
          загружены.
        </p>
      </div>

      <div className={styles.summaryCard}>
        <h3 className={styles.summaryTitle}>Проверка фотографий</h3>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>
            <MdPerson size={18} /> Селфи
          </span>
          <span className={styles.summaryValue}>
            <MdCheckCircle size={16} /> Загружено
          </span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>
            <MdCameraAlt size={18} /> Фото салона
          </span>
          <span className={styles.summaryValue}>
            <MdCheckCircle size={16} /> Загружено
          </span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>
            <MdCameraAlt size={18} /> Фото кузова
          </span>
          <span className={styles.summaryValue}>
            <MdCheckCircle size={16} /> Загружено
          </span>
        </div>
      </div>

      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
        />
        <span className={styles.checkboxLabel}>
          Подтверждаю возврат автомобиля. Состояние зафиксировано фотографиями.
        </span>
      </label>
    </div>
  );
}
