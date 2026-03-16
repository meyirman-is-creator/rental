"use client";

import { useState } from "react";
import {
  MdCameraAlt,
  MdCheck,
  MdPerson,
  MdDirectionsCar,
  MdInfoOutline,
} from "react-icons/md";
import styles from "./selfie-exterior-feature.module.scss";

type PhotoSlot = "selfie" | "front" | "rear" | "left" | "right";

const SLOTS: { id: PhotoSlot; label: string; icon: typeof MdPerson }[] = [
  { id: "selfie", label: "Селфи с авто", icon: MdPerson },
  { id: "front", label: "Перед", icon: MdDirectionsCar },
  { id: "rear", label: "Зад", icon: MdDirectionsCar },
  { id: "left", label: "Левый бок", icon: MdDirectionsCar },
  { id: "right", label: "Правый бок", icon: MdDirectionsCar },
];

export function SelfieExteriorFeature() {
  const [uploaded, setUploaded] = useState<Record<PhotoSlot, boolean>>({
    selfie: false,
    front: false,
    rear: false,
    left: false,
    right: false,
  });

  const handleUpload = (slot: PhotoSlot) => {
    setUploaded((prev) => ({ ...prev, [slot]: true }));
  };

  return (
    <div className={styles.selfieExterior}>
      <div>
        <h2 className={styles.sectionTitle}>Селфи и фото кузова</h2>
        <p className={styles.sectionDesc}>
          Сделайте селфи рядом с автомобилем и фотографии кузова со всех сторон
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
              {done && (
                <div className={styles.checkMark}>
                  <MdCheck size={14} />
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className={styles.tipCard}>
        <MdInfoOutline size={20} className={styles.tipIcon} />
        <span className={styles.tipText}>
          Фотографии должны быть чёткими и отображать текущее состояние
          автомобиля. Убедитесь, что все повреждения зафиксированы.
        </span>
      </div>
    </div>
  );
}
