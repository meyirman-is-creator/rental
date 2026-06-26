"use client";

import { Car } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RentTelemetry } from "@/entities/client/rent/drive";
import { useKeyRemoteState } from "@/features/client/rent/drive/key/hooks/use-key-remote-state";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./key-remote-card.module.scss";

interface Props {
  rentalId: string;
  carName: string;
  carPhoto: string | null;
  telemetry: RentTelemetry | null;
  /** ISO время старта возврата (`POST /return/start`). Как только не null —
   *  бэк уже сделал take_key, toggle прячем. */
  returnStartedAt: string | null;
  /** `state.checklist.guide_read.ok` — после ack гайда замки
   *  залочены до завершения аренды. */
  guideRead: boolean;
}

export function KeyRemoteCard({
  rentalId,
  carName,
  carPhoto,
  telemetry,
  returnStartedAt,
  guideRead,
}: Props) {
  const t = useTranslations("clientRentDrive.keyRemote");
  const {
    issued,
    locked,
    pending,
    error,
    toggleKey,
    lock,
    unlock,
    toggleKeyDisabled,
    locksDisabled,
  } = useKeyRemoteState(rentalId, telemetry, returnStartedAt, guideRead);

  const toggleBusy = pending === "give_key" || pending === "take_key";
  const lockBusy = pending === "close_locks";
  const unlockBusy = pending === "open_locks";

  const photoSrc = carPhoto ? getImageUrl(carPhoto) ?? carPhoto : null;

  return (
    <section className={styles.card} aria-label={t("eyebrow")}>
      <header className={styles.header}>
        <div className={styles.headerIcon} aria-hidden>
          {photoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoSrc}
              alt=""
              className={styles.headerIconImg}
              loading="lazy"
            />
          ) : (
            <Car size={22} strokeWidth={2.2} />
          )}
        </div>
        <div className={styles.headerText}>
          <span className={styles.eyebrow}>{t("eyebrow")}</span>
          <span className={styles.carName}>{carName || t("fallbackCar")}</span>
        </div>
        {/* Pill «Ключ выдан/скрыт» имеет смысл только пока доступен
            toggle. После селфи/салона он фиксируется (take_key уже ушёл
            автоматически), pill становится визуальным шумом — прячем. */}
        {!toggleKeyDisabled ? (
          <span
            className={`${styles.statusPill} ${issued ? styles.statusIssued : styles.statusHidden}`}
          >
            <span className={styles.statusDot} aria-hidden />
            {issued ? t("status.issued") : t("status.hidden")}
          </span>
        ) : (
          <span
            className={`${styles.statusPill} ${locked ? styles.statusLocked : styles.statusUnlocked}`}
          >
            <span className={styles.statusDot} aria-hidden />
            {locked ? t("status.locked") : t("status.unlocked")}
          </span>
        )}
      </header>

      <div className={styles.stage}>
        <div className={styles.scene}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/pipeline/key_of_car.png"
            alt=""
            className={`${styles.blade} ${issued ? styles.bladeOut : ""}`}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/pipeline/remote_control_of_car.png"
            alt=""
            className={styles.fob}
          />

          <div className={styles.overlay}>
            <svg viewBox="0 0 266 614" className={styles.zones} aria-hidden>
              {toggleKeyDisabled ? null : (
                <circle
                  cx="89"
                  cy="45"
                  r="46"
                  className={`${styles.zone} ${issued ? styles.zoneRoundActive : styles.zoneRoundIdle}`}
                  onClick={() => {
                    if (toggleBusy) return;
                    void toggleKey();
                  }}
                />
              )}
              <circle
                cx="133"
                cy="167"
                r="49"
                className={`${styles.zone} ${locked ? styles.zoneClosedActive : styles.zoneClosedIdle} ${locksDisabled ? styles.zoneDisabled : ""}`}
                onClick={() => {
                  if (lockBusy || locksDisabled) return;
                  void lock();
                }}
              />
              <circle
                cx="137"
                cy="314"
                r="49"
                className={`${styles.zone} ${!locked ? styles.zoneOpenActive : styles.zoneOpenIdle} ${locksDisabled ? styles.zoneDisabled : ""}`}
                onClick={() => {
                  if (unlockBusy || locksDisabled) return;
                  void unlock();
                }}
              />
            </svg>

            {toggleKeyDisabled ? null : (
              <div
                className={`${styles.leader} ${styles.leaderToggle}`}
                aria-hidden
              />
            )}

            {toggleKeyDisabled ? null : (
              <button
                type="button"
                className={`${styles.label} ${styles.labelToggle}`}
                onClick={() => void toggleKey()}
                disabled={toggleBusy}
              >
                {issued ? t("labels.hideKey") : t("labels.showKey")}
              </button>
            )}
          </div>
        </div>

        <div className={styles.titleBlock}>
          <p className={styles.title}>
            {toggleKeyDisabled
              ? locked
                ? t("state.lockedTitle")
                : t("state.unlockedTitle")
              : issued
                ? t("state.issuedTitle")
                : t("state.hiddenTitle")}
          </p>
          <p className={styles.sub}>
            {toggleKeyDisabled
              ? locked
                ? t("state.lockedSub")
                : t("state.unlockedSub")
              : issued
                ? t("state.issuedSub")
                : t("state.hiddenSub")}
          </p>
        </div>
      </div>

      <p className={styles.hint}>
        {locksDisabled ? t("hintLocked") : t("hint")}
      </p>

      {error ? <p className={styles.error}>{t("error")}</p> : null}
    </section>
  );
}
