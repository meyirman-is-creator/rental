"use client";

import Image from "next/image";
import { Camera, Check, Loader2, RotateCw } from "lucide-react";
import { RetryImage } from "@/shared/ui/retry-image";
import styles from "./photo-slots-grid.module.scss";

export interface PhotoSlotDef {
  key: string;
  left: string;
  top: string;
}

interface PhotoSlotsGridProps {
  /** Src фонового изображения (car_exterior.png / car_interior.png). */
  bgImage: string;
  /** Позиции слотов + human-key для aria-label и лейбла кнопки. */
  slots: PhotoSlotDef[];
  /** Подпись слота (i, slotKey → localized label для aria). */
  getSlotLabel: (slot: PhotoSlotDef, index: number) => string;
  /** Индексы в baseViewerItems по slot.key. */
  slotIdxByKey: Map<string, number>;
  /** URL фото для слота (для thumb + просмотра). */
  getPhotoUrl: (photoIdx: number) => string | undefined;
  isSlotDone: (i: number) => boolean;
  isSlotLoading: (i: number) => boolean;
  isSlotFailed: (i: number) => boolean;
  onCapture: (i: number) => void;
  onOpenViewer: (photoIdx: number) => void;
}

// Универсальная сетка слотов для фото-шагов (exterior / interior).
// Общий рендер: фоновая картинка машины + N абсолютно-позиционированных
// кнопок-камер. Каждая кнопка сама тянет своё состояние
// (empty/loading/done+thumb/done/failed) — grid не хранит state,
// решения делает содержащий step-widget.
export function PhotoSlotsGrid({
  bgImage,
  slots,
  getSlotLabel,
  slotIdxByKey,
  getPhotoUrl,
  isSlotDone,
  isSlotLoading,
  isSlotFailed,
  onCapture,
  onOpenViewer,
}: PhotoSlotsGridProps) {
  return (
    <div className={styles.carCard}>
      <Image
        src={bgImage}
        alt=""
        width={680}
        height={1000}
        priority
        className={styles.carImg}
      />
      {slots.map((slot, i) => {
        const done = isSlotDone(i);
        const loading = isSlotLoading(i);
        const failed = !done && !loading && isSlotFailed(i);
        const photoIdx = slotIdxByKey.get(slot.key);
        const photoUrl =
          photoIdx !== undefined ? getPhotoUrl(photoIdx) : undefined;

        const stateCls = loading
          ? styles.slotLoading
          : failed
            ? styles.slotError
            : done && photoUrl
              ? styles.slotThumb
              : done
                ? styles.slotDone
                : styles.slotEmpty;

        const onClick = () => {
          if (done && photoIdx !== undefined && photoUrl) {
            onOpenViewer(photoIdx);
          } else {
            onCapture(i);
          }
        };

        return (
          <button
            key={slot.key}
            type="button"
            className={`${styles.slot} ${stateCls}`}
            style={{ left: slot.left, top: slot.top }}
            onClick={onClick}
            disabled={loading || (done && !photoUrl)}
            aria-label={getSlotLabel(slot, i)}
            aria-busy={loading || undefined}
          >
            {loading ? (
              <Loader2
                size={20}
                strokeWidth={2.5}
                aria-hidden
                className={styles.spin}
              />
            ) : failed ? (
              <>
                <RotateCw size={18} strokeWidth={2.5} aria-hidden />
                <span className={styles.slotNum} aria-hidden>
                  !
                </span>
              </>
            ) : done && photoUrl ? (
              <>
                <Check
                  size={20}
                  strokeWidth={2.5}
                  aria-hidden
                  className={styles.slotThumbCheck}
                />
                <RetryImage
                  src={photoUrl}
                  className={styles.slotThumbImg}
                  onFinalError={(e) => {
                    e.currentTarget.parentElement?.classList.add(
                      styles.slotThumbBroken,
                    );
                  }}
                />
              </>
            ) : done ? (
              <Check size={20} strokeWidth={2.5} aria-hidden />
            ) : (
              <>
                <Camera size={20} strokeWidth={2} aria-hidden />
                <span className={styles.slotNum} aria-hidden>
                  {i + 1}
                </span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
