"use client";

import React, { useCallback, useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { MdOutlinedFlag, MdHeadsetMic, MdLanguage, MdChevronRight, MdCheck } from "react-icons/md";
import { setCitizenKz } from "@/entities/client";
import { clearTokens, getMe, getMyApplication, saveMeCache } from "@/entities/auth";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { clearUser } from "@/entities/auth/model/authSlice";
import { selectUser, selectServerTimeOffsetMs } from "@/entities/auth/model/selectors";
import { locales, type Locale } from "@/i18n/config";
import { setLocale, LOCALE_LABELS } from "@/shared/lib/locale";
import { UploadDocumentSupports } from "@/widgets/auth/upload-document";
import { UploadDocumentMap } from "@/features/auth/auth-upload-document/map";
import styles from "./page.module.scss";

const LOCALE_FLAGS: Record<Locale, string> = {
  ru: "RU",
  kz: "KZ",
  en: "EN",
  zh: "ZH",
};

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
  const tCommon = useTranslations("common");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const currentLocale = useLocale() as Locale;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const closeLang = useCallback(() => setLangOpen(false), []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLang();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [closeLang]);

  const handleLocaleChange = useCallback((locale: Locale) => {
    if (locale !== currentLocale) setLocale(locale);
  }, [currentLocale]);

  const handleLogout = useCallback(() => {
    clearTokens();
    dispatch(clearUser());
    router.push("/auth");
  }, [dispatch, router]);

  const user = useAppSelector(selectUser);
  const serverTimeOffsetMs = useAppSelector(selectServerTimeOffsetMs);

  const serverNow = useCallback(
    () => Date.now() - serverTimeOffsetMs,
    [serverTimeOffsetMs]
  );

  const endTimeMs = useMemo(() => {
    if (!user?.createdAt) return null;
    return new Date(user.createdAt).getTime() + BONUS_DURATION_MS;
  }, [user?.createdAt]);

  const [remainingMs, setRemainingMs] = useState(() => {
    if (!endTimeMs) return 0;
    return Math.max(0, endTimeMs - serverNow());
  });

  useEffect(() => {
    if (!endTimeMs) return;
    const tick = () => {
      setRemainingMs(Math.max(0, endTimeMs - serverNow()));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endTimeMs, serverNow]);

  const showBonus = endTimeMs !== null && remainingMs > 0;
  const timeLeft = formatTimeLeft(remainingMs);
  const progress = endTimeMs ? Math.min(1, remainingMs / BONUS_DURATION_MS) : 0;
  const CIRCLE_R = 72;
  const CIRCLE_C = 2 * Math.PI * CIRCLE_R;
  const circleOffset = CIRCLE_C * (1 - progress);
  const CIRCLE_SIZE = 160;

  const toDateOnly = useCallback((v: string | null | undefined) =>
    v && typeof v === "string" && v.length >= 10 ? v.slice(0, 10) : "", []);

  const handleSelect = useCallback(
    async (isCitizen: boolean) => {
      setError(null);
      setLoading(true);
      try {
        await setCitizenKz(isCitizen);
        const [me, application] = await Promise.all([getMe(), getMyApplication()]);
        const iin = application?.iin ?? me.iin ?? null;
        const birthDate = toDateOnly(me.birthDate);
        const driverLicenseExpiry = toDateOnly(me.driversLicenseExpiry);
        const expiry = toDateOnly(application?.idCardExpiry);
        saveMeCache({
          id: me.id,
          isEmailVerified: me.isEmailVerified,
          isDocumentsUploaded: me.isDocumentsUploaded,
          isInformationsFilled: me.isInformationsFilled,
          isCitizenKz: me.isCitizenKz,
          isContractsSigned: me.isContractsSigned,
          isPhotosUploaded: me.isPhotosUploaded,
          isCertificatesUploaded: me.isCertificatesUploaded,
          email: me.email,
          role: me.role,
          firstName: me.firstName,
          lastName: me.lastName,
          patronymic: me.middleName,
          iin,
          passportNumber: me.passportNumber,
          birthDate,
          driverLicenseExpiry,
          idCardExpiry: expiry,
          passportExpiry: expiry,
        });
        const params = new URLSearchParams();
        params.set("citizen", String(isCitizen));
        if (me.firstName) params.set("firstName", me.firstName);
        if (me.lastName) params.set("lastName", me.lastName);
        if (me.middleName) params.set("patronymic", me.middleName);
        if (iin) params.set("iin", iin);
        if (me.passportNumber) params.set("passportNumber", me.passportNumber);
        if (birthDate) params.set("birthDate", birthDate);
        if (driverLicenseExpiry) params.set("driverLicenseExpiry", driverLicenseExpiry);
        if (expiry) {
          params.set("idCardExpiry", expiry);
          params.set("passportExpiry", expiry);
        }
        router.push(`/auth/upload-document/informations?${params.toString()}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    },
    [router, toDateOnly]
  );

  const handleSelectYes = useCallback(() => handleSelect(true), [handleSelect]);
  const handleSelectNo = useCallback(() => handleSelect(false), [handleSelect]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button
          type="button"
          className={styles.logoutBtn}
          onClick={handleLogout}
          aria-label={tCommon("sidebar.logout")}
          title={tCommon("sidebar.logout")}
        >
          {tCommon("sidebar.logout")}
        </button>

        <div className={styles.headerRight}>
          <div className={styles.langWrap}>
            <button
              type="button"
              className={styles.langToggle}
              onClick={() => setLangOpen((o) => !o)}
              aria-expanded={langOpen}
              aria-haspopup="listbox"
              aria-label={tCommon("sidebar.language")}
            >
              <MdLanguage size={20} aria-hidden />
              <span>{LOCALE_FLAGS[currentLocale]}</span>
              <MdChevronRight
                size={18}
                className={`${styles.langChevron} ${langOpen ? styles.langChevronOpen : ""}`}
                aria-hidden
              />
            </button>
            {langOpen && (
              <>
                <div className={styles.langBackdrop} onClick={closeLang} aria-hidden />
                <div className={styles.langDropdown} role="listbox">
                  {locales.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      role="option"
                      aria-selected={loc === currentLocale}
                      className={`${styles.langOption} ${loc === currentLocale ? styles.langOptionActive : ""}`}
                      onClick={() => handleLocaleChange(loc)}
                    >
                      <span className={styles.langFlag}>{LOCALE_FLAGS[loc]}</span>
                      <span className={styles.langLabel}>{LOCALE_LABELS[loc]}</span>
                      {loc === currentLocale && (
                        <MdCheck size={18} className={styles.langCheck} aria-hidden />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <button
            type="button"
            className={styles.supportBtn}
            onClick={() => setSupportOpen(true)}
            aria-label={t("support")}
            title={t("support")}
          >
            <MdHeadsetMic size={22} aria-hidden />
          </button>
        </div>
      </header>

      <div className={styles.content}>
        <UploadDocumentMap />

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

        {showBonus && (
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
        )}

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
