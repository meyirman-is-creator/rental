"use client";

import { useState } from "react";
import { MdCameraAlt, MdCheck } from "react-icons/md";
import styles from "./interior-photos-feature.module.scss";

type InteriorSlot = "dashboard" | "backSeat" | "trunk" | "odometer";

const SLOTS: { id: InteriorSlot; label: string }[] = [
  { id: "dashboard", label: "Передняя панель" },
  { id: "backSeat", label: "Задний ряд" },
  { id: "trunk", label: "Багажник" },
  { id: "odometer", label: "Одометр" },
];

export function InteriorPhotosFeature() {
  const [uploaded, setUploaded] = useState<Record<InteriorSlot, boolean>>({
    dashboard: false,
    backSeat: false,
    trunk: false,
    odometer: false,
  });

  const handleUpload = (slot: InteriorSlot) => {
    setUploaded((prev) => ({ ...prev, [slot]: true }));
  };

  return (
    <div className={styles.interiorPhotos}>
      <div>
        <h2 className={styles.sectionTitle}>Фото салона</h2>
        <p className={styles.sectionDesc}>
          Сфотографируйте салон автомобиля: переднюю панель, задний ряд,
          багажник и одометр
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
