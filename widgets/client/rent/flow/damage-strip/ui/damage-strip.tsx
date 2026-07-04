"use client";

import { AlertCircle, Loader2, Plus } from "lucide-react";
import { RetryImage } from "@/shared/ui/retry-image";
import type { CarSlotViewerItem } from "@/widgets/client/rent/flow/car-slots-grid";
import styles from "./damage-strip.module.scss";

export interface DamageStripProps {
  title: string;
  hint: string;
  captureAria: string;
  damageDone: number;
  damageLimit: number;
  viewerItems: CarSlotViewerItem[];
  isDamageSlotDone: (i: number) => boolean;
  loadingSlots: Set<number>;
  failedSlots: Set<number>;
  onAdd: () => void;
  onOpenViewer: (i: number) => void;
  itemLabel: (i: number) => string;
  retryImageInitialDelayMs?: number;
}

export function DamageStrip({
  title,
  hint,
  captureAria,
  damageDone,
  damageLimit,
  viewerItems,
  isDamageSlotDone,
  loadingSlots,
  failedSlots,
  onAdd,
  onOpenViewer,
  itemLabel,
  retryImageInitialDelayMs,
}: DamageStripProps) {
  return (
    <section className={styles.damages}>
      <div className={styles.damagesHead}>
        <div className={styles.damagesText}>
          <h3 className={styles.damagesTitle}>{title}</h3>
          <p className={styles.damagesHint}>{hint}</p>
        </div>
        <span className={styles.damagesCounter}>
          {damageDone} / {damageLimit}
        </span>
      </div>

      <div className={styles.damagesRow}>
        {Array.from({ length: damageLimit }).map((_, i) => {
          const done = isDamageSlotDone(i);
          if (done) {
            const item = viewerItems[i];
            const photoUrl = item?.url;
            if (!photoUrl) {
              return <div key={i} className={styles.damageDone} aria-hidden />;
            }
            return (
              <button
                key={i}
                type="button"
                className={styles.damageThumb}
                onClick={() => onOpenViewer(i)}
                aria-label={itemLabel(i + 1)}
              >
                <RetryImage
                  src={photoUrl}
                  className={styles.damageThumbImg}
                  loading="lazy"
                  initialDelayMs={retryImageInitialDelayMs}
                  onFinalError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </button>
            );
          }
          if (i === damageDone) {
            const isLoading = loadingSlots.has(i);
            const isFailed = !isLoading && failedSlots.has(i);
            const stateClass = isLoading
              ? styles.damageAddLoading
              : isFailed
                ? styles.damageAddError
                : "";
            return (
              <button
                key={i}
                type="button"
                className={`${styles.damageAdd} ${stateClass}`}
                onClick={onAdd}
                disabled={isLoading}
                aria-label={captureAria}
                aria-busy={isLoading || undefined}
              >
                {isLoading ? (
                  <Loader2
                    size={22}
                    strokeWidth={2}
                    aria-hidden
                    className={styles.spin}
                  />
                ) : isFailed ? (
                  <AlertCircle size={22} strokeWidth={2} aria-hidden />
                ) : (
                  <Plus size={22} strokeWidth={2} aria-hidden />
                )}
              </button>
            );
          }
          return <div key={i} className={styles.damageSlot} aria-hidden />;
        })}
      </div>
    </section>
  );
}
