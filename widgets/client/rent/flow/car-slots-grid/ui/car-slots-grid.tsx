"use client";

import Image from "next/image";
import { Camera, Check, Loader2, RotateCw } from "lucide-react";
import { RetryImage } from "@/shared/ui/retry-image";
import styles from "./car-slots-grid.module.scss";

export interface CarSlotDef {
  key: string;
  left: string;
  top: string;
}

export interface CarSlotViewerItem {
  url: string;
  label: string;
}

export interface CarSlotsGridProps {
  imageSrc: string;
  slots: readonly CarSlotDef[];
  isSlotDone: (i: number) => boolean;
  loadingSlots: Set<number>;
  failedSlots: Set<number>;
  viewerItems: CarSlotViewerItem[];
  slotIdxByKey: Map<string, number>;
  slotLabel: (slotKey: string) => string;
  onSlotClick: (
    slotIndex: number,
    args: { done: boolean; photoUrl: string | null; photoIdx: number | undefined },
  ) => void;
  /** Только для interior: превью появляется сразу без hold-delay. */
  retryImageInitialDelayMs?: number;
}

export function CarSlotsGrid({
  imageSrc,
  slots,
  isSlotDone,
  loadingSlots,
  failedSlots,
  viewerItems,
  slotIdxByKey,
  slotLabel,
  onSlotClick,
  retryImageInitialDelayMs,
}: CarSlotsGridProps) {
  return (
    <div className={styles.carCard}>
      <Image
        src={imageSrc}
        alt=""
        width={680}
        height={1000}
        priority
        className={styles.carImg}
      />
      {slots.map((slot, i) => {
        const done = isSlotDone(i);
        const isLoading = loadingSlots.has(i);
        const isFailed = !done && !isLoading && failedSlots.has(i);
        const photoIdx = slotIdxByKey.get(slot.key);
        const photoUrl =
          photoIdx !== undefined ? viewerItems[photoIdx]?.url ?? null : null;

        // Приоритет: loading → failed → done+thumb → done → empty.
        const stateCls = isLoading
          ? styles.slotLoading
          : isFailed
            ? styles.slotError
            : done && photoUrl
              ? styles.slotThumb
              : done
                ? styles.slotDone
                : styles.slotEmpty;

        return (
          <button
            key={slot.key}
            type="button"
            className={`${styles.slot} ${stateCls}`}
            style={{ left: slot.left, top: slot.top }}
            onClick={() => onSlotClick(i, { done, photoUrl, photoIdx })}
            disabled={isLoading || (done && !photoUrl)}
            aria-label={`${i + 1}. ${slotLabel(slot.key)}`}
            aria-busy={isLoading || undefined}
          >
            {isLoading ? (
              <Loader2
                size={20}
                strokeWidth={2.5}
                aria-hidden
                className={styles.spin}
              />
            ) : isFailed ? (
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
                  initialDelayMs={retryImageInitialDelayMs}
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
