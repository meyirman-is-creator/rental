"use client";

import { useState } from "react";
import {
  MdAssignment,
  MdCheckCircle,
  MdCameraAlt,
  MdDescription,
  MdPerson,
} from "react-icons/md";
import styles from "./acceptance-act-feature.module.scss";

export function AcceptanceActFeature() {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className={styles.acceptanceAct}>
      <div className={styles.docPreview}>
        <div className={styles.docIcon}>
          <MdAssignment size={32} />
        </div>
        <h2 className={styles.docTitle}>Акт приёма-передачи</h2>
        <p className={styles.docDesc}>
          Подтвердите приём автомобиля. Все фотографии и договор должны быть
          загружены.
        </p>
      </div>

      <div className={styles.summaryCard}>
        <h3 className={styles.summaryTitle}>Проверка готовности</h3>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>
            <MdDescription size={18} /> Договор
          </span>
          <span className={styles.summaryValue}>
            <MdCheckCircle size={16} /> Подписан
          </span>
        </div>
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
            <MdCameraAlt size={18} /> Фото кузова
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
      </div>

      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
        />
        <span className={styles.checkboxLabel}>
          Подтверждаю приём автомобиля в текущем состоянии. Все повреждения
          зафиксированы фотографиями.
        </span>
      </label>
    </div>
  );
}
