"use client";

import { useState } from "react";
import { MdDescription, MdCheckCircle } from "react-icons/md";
import styles from "./contract-sign-feature.module.scss";

export function ContractSignFeature() {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className={styles.contractSign}>
      <div className={styles.docPreview}>
        <div className={styles.docIcon}>
          <MdDescription size={32} />
        </div>
        <h2 className={styles.docTitle}>Договор аренды</h2>
        <p className={styles.docDesc}>
          Ознакомьтесь с условиями договора аренды автомобиля и подтвердите
          согласие для продолжения
        </p>
      </div>

      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
        />
        <span className={styles.checkboxLabel}>
          Я ознакомился с условиями договора аренды и принимаю их в полном объёме
        </span>
      </label>

      {agreed && (
        <div className={styles.signedBadge}>
          <MdCheckCircle size={20} />
          Договор подтверждён
        </div>
      )}
    </div>
  );
}
