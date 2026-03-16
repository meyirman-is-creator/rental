"use client";

import { useState } from "react";
import { MdCameraAlt, MdCheck } from "react-icons/md";
import styles from "./selfie-interior-feature.module.scss";

type Slot = "selfie" | "dashboard" | "backSeat" | "trunk";

const SLOTS: { id: Slot; label: string }[] = [
  { id: "selfie", label: "Селфи с авто" },
  { id: "dashboard", label: "Передняя панель" },
  { id: "backSeat", label: "Задний ряд" },
  { id: "trunk", label: "Багажник" },
];

export function SelfieInteriorFeature() {
  const [uploaded, setUploaded] = useState<Record<Slot, boolean>>({
    selfie: false,
    dashboard: false,
    backSeat: false,
    trunk: false,
  });

  const handleUpload = (slot: Slot) => {
    setUploaded((prev) => ({ ...prev, [slot]: true }));
  };

  return (
    <div className={styles.selfieInterior}>
      <div>
        <h2 className={styles.sectionTitle}>Селфи и фото салона</h2>
        <p className={styles.sectionDesc}>
          Сделайте селфи рядом с автомобилем и фотографии салона при возврате
        </p>
      </div>

      <div className={styles.uploadGrid}>
        {SLOTS.map((slot) => {
          const done = uploaded[slot.id];
          return (
            <button
              key={slot.id}
              className={`${styles.uploadCard} ${done ? styles.uploadCardDone : ""}`}
              onClick={() => handleUpload(slot.id)}
            >
              <div
                className={`${styles.uploadIcon} ${done ? styles.uploadIconDone : ""}`}
              >
                {done ? <MdCheck size={22} /> : <MdCameraAlt size={22} />}
              </div>
              <span
                className={`${styles.uploadLabel} ${done ? styles.uploadLabelDone : ""}`}
              >
                {slot.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
