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
  /** Роль клиента — для owner после первой interior-фотки toggle
   *  прячется (селфи owner не делает). */
  isOwner: boolean;
  /** `checklist.after_selfie.ok` — для рентера это и есть порог. */
  selfieDone: boolean;
  /** `checklist.after_interior.have > 0` — для owner это порог. */
  interiorHasPhoto: boolean;
  /** `checklist.guide_read.ok` — после ack гайда замки залочены до
   *  завершения аренды. */
  guideRead: boolean;
}

export function KeyRemoteCard({
  rentalId,
  carName,
  carPhoto,
  telemetry,
  isOwner,
  selfieDone,
  interiorHasPhoto,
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
  } = useKeyRemoteState(rentalId, telemetry, {
    isOwner,
    selfieDone,
    interiorHasPhoto,
    guideRead,
  });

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
              {locksDisabled ? null : (
                <>
                  <circle
                    cx="133"
                    cy="167"
                    r="49"
                    className={`${styles.zone} ${locked ? styles.zoneClosedActive : styles.zoneClosedIdle}`}
                    onClick={() => {
                      if (lockBusy) return;
                      void lock();
                    }}
                  />
                  <circle
                    cx="137"
                    cy="314"
                    r="49"
                    className={`${styles.zone} ${!locked ? styles.zoneOpenActive : styles.zoneOpenIdle}`}
                    onClick={() => {
                      if (unlockBusy) return;
                      void unlock();
                    }}
                  />
                </>
              )}
            </svg>

            {toggleKeyDisabled ? null : (
              <>
                <div
                  className={`${styles.leader} ${styles.leaderToggle}`}
                  aria-hidden
                />
                <button
                  type="button"
                  className={`${styles.label} ${styles.labelToggle}`}
                  onClick={() => void toggleKey()}
                  disabled={toggleBusy}
                >
                  {issued ? t("labels.hideKey") : t("labels.showKey")}
                </button>
              </>
            )}
            {locksDisabled ? null : (
              <>
                <div
                  className={`${styles.leader} ${styles.leaderClose}`}
                  aria-hidden
                />
                <div
                  className={`${styles.leader} ${styles.leaderOpen}`}
                  aria-hidden
                />
                <button
                  type="button"
                  className={`${styles.label} ${styles.labelClose}`}
                  onClick={() => void lock()}
                  disabled={lockBusy}
                >
                  {t("labels.lock")}
                </button>
                <button
                  type="button"
                  className={`${styles.label} ${styles.labelOpen}`}
                  onClick={() => void unlock()}
                  disabled={unlockBusy}
                >
                  {t("labels.unlock")}
                </button>
              </>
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
