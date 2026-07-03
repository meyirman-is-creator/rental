"use client";

import { AlertCircle, Loader2, Plus } from "lucide-react";
import { RetryImage } from "@/shared/ui/retry-image";
import styles from "./damage-panel.module.scss";

interface DamagePanelProps {
  title: string;
  hint: string;
  addAriaLabel: string;
  captureItemLabel: (index: number) => string;
  damageDone: number;
  damageLimit: number;
  /** URL'ы уже снятых damage-фото (в порядке съёмки). */
  photoUrls: (string | undefined)[];
  isDamageSlotLoading: (i: number) => boolean;
  isDamageSlotFailed: (i: number) => boolean;
  onFire: () => void;
  onOpenViewer: (i: number) => void;
}

// Универсальная панель повреждений: заголовок + счётчик + сетка на
// N слотов. Первые damageDone — миниатюры фото, слот с индексом
// damageDone — активная кнопка «+», остальные — пустые.
export function DamagePanel({
  title,
  hint,
  addAriaLabel,
  captureItemLabel,
  damageDone,
  damageLimit,
  photoUrls,
  isDamageSlotLoading,
  isDamageSlotFailed,
  onFire,
  onOpenViewer,
}: DamagePanelProps) {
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
          const done = i < damageDone;
          if (done) {
            const photoUrl = photoUrls[i];
            if (!photoUrl) {
              return (
                <div key={i} className={styles.damageDone} aria-hidden />
              );
            }
            return (
              <button
                key={i}
                type="button"
                className={styles.damageThumb}
                onClick={() => onOpenViewer(i)}
                aria-label={captureItemLabel(i + 1)}
              >
                <RetryImage
                  src={photoUrl}
                  className={styles.damageThumbImg}
                  loading="lazy"
                  onFinalError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </button>
            );
          }
          if (i === damageDone) {
            const loading = isDamageSlotLoading(i);
            const failed = !loading && isDamageSlotFailed(i);
            const stateClass = loading
              ? styles.damageAddLoading
              : failed
                ? styles.damageAddError
                : "";
            return (
              <button
                key={i}
                type="button"
                className={`${styles.damageAdd} ${stateClass}`}
                onClick={onFire}
                disabled={loading}
                aria-label={addAriaLabel}
                aria-busy={loading || undefined}
              >
                {loading ? (
                  <Loader2
                    size={22}
                    strokeWidth={2}
                    aria-hidden
                    className={styles.spin}
                  />
                ) : failed ? (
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
