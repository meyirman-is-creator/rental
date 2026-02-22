"use client";

import React, { useCallback, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack, MdOutlinedFlag, MdHeadsetMic } from "react-icons/md";
import { setCitizenKz } from "@/entities/client";
import { UploadDocumentSupports } from "@/widgets/auth/upload-document";
import styles from "./page.module.scss";

const SITE_URL = "https://azvmotors.kz/";
const BONUS_DURATION_MS = 6 * 60 * 60 * 1000;

function formatTimeLeft(ms: number): string {
  if (ms <= 0) return "00:00:00";
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

export default function UploadDocumentCitizenshipPage() {
  const t = useTranslations("authUploadDocument");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);

  const endTime = useMemo(() => Date.now() + BONUS_DURATION_MS, []);
  const [remainingMs, setRemainingMs] = useState(() =>
    Math.max(0, endTime - Date.now())
  );

  useEffect(() => {
    const tick = () => {
      setRemainingMs((prev) => Math.max(0, endTime - Date.now()));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endTime]);

  const timeLeft = formatTimeLeft(remainingMs);
  const progress = Math.min(1, remainingMs / BONUS_DURATION_MS);
  const CIRCLE_R = 72;
  const CIRCLE_C = 2 * Math.PI * CIRCLE_R;
  const circleOffset = CIRCLE_C * (1 - progress);
  const CIRCLE_SIZE = 160;

  const handleSelect = useCallback(
    async (isCitizen: boolean) => {
      setError(null);
      setLoading(true);
      try {
        await setCitizenKz(isCitizen);
        router.push(`/auth/upload-document/informations?citizen=${isCitizen}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  const handleSelectYes = useCallback(() => handleSelect(true), [handleSelect]);
  const handleSelectNo = useCallback(() => handleSelect(false), [handleSelect]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link href="/auth" className={styles.backLink} aria-label={t("back")}>
          <MdArrowBack size={26} />
        </Link>
        <button
          type="button"
          className={styles.supportBtn}
          onClick={() => setSupportOpen(true)}
          aria-label={t("support")}
          title={t("support")}
        >
          <MdHeadsetMic size={22} aria-hidden />
        </button>
      </header>

      <div className={styles.content}>
        <div className={styles.iconWrap} aria-hidden>
          <MdOutlinedFlag size={48} className={styles.icon} />
        </div>

        <h1 className={styles.headline}>{t("headline")}</h1>
        <p className={styles.subheadline}>{t("subheadline")}</p>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.buttons}>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonPrimary}`}
            onClick={handleSelectYes}
            disabled={loading}
          >
            {loading ? "…" : t("yesButton")}
          </button>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonOutline}`}
            onClick={handleSelectNo}
            disabled={loading}
          >
            {t("noButton")}
          </button>
        </div>

        <div className={styles.bonusBlock}>
          <p className={styles.bonusText}>{t("bonusText")}</p>
          <div
            className={styles.bonusTimerWrap}
            style={{ width: CIRCLE_SIZE, height: CIRCLE_SIZE }}
          >
            <svg
              className={styles.bonusCircleSvg}
              viewBox={`0 0 ${CIRCLE_SIZE} ${CIRCLE_SIZE}`}
              aria-hidden
            >
              <circle
                className={styles.bonusCircleTrack}
                cx={CIRCLE_SIZE / 2}
                cy={CIRCLE_SIZE / 2}
                r={CIRCLE_R}
                fill="none"
              />
              <circle
                className={styles.bonusCircleProgress}
                cx={CIRCLE_SIZE / 2}
                cy={CIRCLE_SIZE / 2}
                r={CIRCLE_R}
                fill="none"
                strokeDasharray={CIRCLE_C}
                strokeDashoffset={circleOffset}
                transform={`rotate(-90 ${CIRCLE_SIZE / 2} ${CIRCLE_SIZE / 2})`}
              />
            </svg>
            <span className={styles.bonusTimer} aria-live="polite">
              {timeLeft}
            </span>
          </div>
        </div>

        <a
          href={SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.siteLink}
        >
          {t("siteLink")}
        </a>
      </div>

      <UploadDocumentSupports
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
      />
    </div>
  );
}
