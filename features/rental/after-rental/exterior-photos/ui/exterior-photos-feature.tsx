"use client";

import { useState } from "react";
import {
  MdCameraAlt,
  MdCheck,
  MdInfoOutline,
} from "react-icons/md";
import styles from "./exterior-photos-feature.module.scss";

type Slot = "front" | "rear" | "left" | "right";

const SLOTS: { id: Slot; label: string }[] = [
  { id: "front", label: "Перед" },
  { id: "rear", label: "Зад" },
  { id: "left", label: "Левый бок" },
  { id: "right", label: "Правый бок" },
];

export function ExteriorPhotosFeature() {
  const [uploaded, setUploaded] = useState<Record<Slot, boolean>>({
    front: false,
    rear: false,
    left: false,
    right: false,
  });

  const handleUpload = (slot: Slot) => {
    setUploaded((prev) => ({ ...prev, [slot]: true }));
  };

  return (
    <div className={styles.exteriorPhotos}>
      <div>
        <h2 className={styles.sectionTitle}>Фото кузова при возврате</h2>
        <p className={styles.sectionDesc}>
          Сфотографируйте кузов автомобиля со всех сторон для фиксации состояния
          при возврате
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

      <div className={styles.tipCard}>
        <MdInfoOutline size={20} className={styles.tipIcon} />
        <span className={styles.tipText}>
          Если появились новые повреждения, обязательно сфотографируйте их
          крупным планом.
        </span>
      </div>
    </div>
  );
}
