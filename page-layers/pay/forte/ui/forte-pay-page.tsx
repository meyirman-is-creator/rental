"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Script from "next/script";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  MdAccountBalanceWallet,
  MdCheck,
  MdErrorOutline,
} from "react-icons/md";
import { saveTokens } from "@/entities/auth/session";
import { checkPayment, createTopup } from "@/entities/pay/forte";
import { formatTenge } from "@/features/client/wallet";
import {
  FORTE_BEGATEWAY_SDK_URL,
  FORTE_LIMITS,
  clearPendingTopup,
  useFortePayment,
  writePendingTopup,
} from "@/features/pay/forte";
import styles from "./forte-pay-page.module.scss";

type Stage =
  | "validating"
  | "creating"
  | "waitingSdk"
  | "openingWidget"
  | "iframeOpen"
  | "verifying"
  | "success"
  | "stillProcessing"
  | "error";

const POLL_INTERVAL_MS = 1500;
const POLL_MAX_ATTEMPTS = 20;
const SDK_WAIT_TIMEOUT_MS = 8_000;

type Lang = "ru" | "kz" | "en";

interface SuccessInfo {
  amount: number;
  balance: number | null;
  bonus: number;
  trackingId: string;
  processing: boolean;
}

function pickLang(value: string | null): Lang {
  if (value === "ru" || value === "kz" || value === "en") return value;
  return "ru";
}

function formatTimestamp(locale: string): string {
  try {
    const tag =
      locale === "kz" ? "kk-KZ" : locale === "en" ? "en-US" : "ru-RU";
    return new Intl.DateTimeFormat(tag, {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toLocaleString();
  }
}

function shortenTrackingId(trackingId: string | null): string | null {
  if (!trackingId) return null;
  const cleaned = trackingId.replace(/[^a-zA-Z0-9]/g, "");
  const tail = cleaned.slice(-6).toUpperCase();
  return tail ? `#${tail}` : null;
}

export function FortePayPage() {
  const t = useTranslations("pay");
  const router = useRouter();
  const searchParams = useSearchParams();

  const accessToken = searchParams.get("access_token");
  const refreshToken = searchParams.get("refresh_token");
  const amountRaw = searchParams.get("amount");
  const promoCode = searchParams.get("promo_code");
  const returnUrl = searchParams.get("return_url");
  const lang = pickLang(searchParams.get("lang"));

  const amount = amountRaw ? parseInt(amountRaw, 10) : 0;

  const [stage, setStage] = useState<Stage>("validating");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sdkReady, setSdkReady] = useState(false);
  const [successInfo, setSuccessInfo] = useState<SuccessInfo | null>(null);

  const startedRef = useRef(false);
  const cancelledRef = useRef(false);
  const trackingRef = useRef<string | null>(null);
  const retryCounterRef = useRef(0);
  /** Сохраняем до replaceState — иначе return_url пропадает из адресной строки */
  const returnUrlRef = useRef<string | null>(null);

  const { initiatePayment } = useFortePayment({ fromWebview: false });

  const goBack = useCallback(() => {
    router.replace("/client/wallet");
  }, [router]);

  const returnToAppOrWallet = useCallback(() => {
    const raw = returnUrlRef.current?.trim();
    if (
      raw &&
      (/^https?:\/\//i.test(raw) || /^[a-z][a-z0-9+.-]*:/i.test(raw))
    ) {
      window.location.href = raw;
      return;
    }
    router.replace("/client/wallet");
  }, [router]);

  const fail = useCallback(
    (key: string) => {
      cancelledRef.current = true;
      setErrorMessage(t(key));
      setStage("error");
    },
    [t],
  );

  const pollStatus = useCallback(
    async (trackingId: string) => {
      for (let attempt = 1; attempt <= POLL_MAX_ATTEMPTS; attempt += 1) {
        if (cancelledRef.current) return;
        try {
          const result = await checkPayment(trackingId);
          if (result.error) {
            // Сетевая/серверная ошибка — попробуем ещё раз.
          } else if (result.status === "completed") {
            clearPendingTopup();
            setSuccessInfo({
              amount: result.amount ?? amount,
              balance: result.balance ?? null,
              bonus: result.bonus ?? 0,
              trackingId,
              processing: false,
            });
            setStage("success");
            return;
          } else if (result.status === "failed") {
            clearPendingTopup();
            fail("topup.errors.paymentFailed");
            return;
          }
        } catch {
          // Игнорируем — попадём в следующую итерацию.
        }
        await new Promise((resolve) =>
          window.setTimeout(resolve, POLL_INTERVAL_MS),
        );
      }
      // Достигли лимита — платёж всё ещё в обработке: показываем чек с заметкой.
      setSuccessInfo({
        amount,
        balance: null,
        bonus: 0,
        trackingId,
        processing: true,
      });
      setStage("success");
    },
    [amount, fail],
  );

  const launchPayment = useCallback(async () => {
    if (cancelledRef.current) return;

    setStage("creating");
    let createResult;
    try {
      createResult = await createTopup({
        amount,
        promo_code: promoCode || undefined,
      });
    } catch {
      fail("topup.errors.createFailed");
      return;
    }

    if (
      createResult.error ||
      !createResult.tracking_id ||
      !createResult.payment_token
    ) {
      setErrorMessage(createResult.message || t("topup.errors.createFailed"));
      setStage("error");
      cancelledRef.current = true;
      return;
    }

    const trackingId = createResult.tracking_id;
    trackingRef.current = trackingId;
    writePendingTopup({
      trackingId,
      amount,
      ts: Date.now(),
      returnUrl: returnUrl || null,
    });

    setStage("waitingSdk");
    const startedAt = Date.now();
    while (!window.BeGateway) {
      if (Date.now() - startedAt > SDK_WAIT_TIMEOUT_MS) {
        fail("topup.errors.widgetFailed");
        return;
      }
      await new Promise((resolve) => window.setTimeout(resolve, 100));
      if (cancelledRef.current) return;
    }

    setStage("openingWidget");
    initiatePayment({
      amount,
      description: `Top-up ${amount}₸`,
      trackingId,
      language: lang,
      returnUrl: undefined,
      onSuccess: () => {
        if (cancelledRef.current) return;
        setStage("verifying");
        void pollStatus(trackingId);
      },
      onFailed: () => {
        if (cancelledRef.current) return;
        fail("topup.errors.paymentFailed");
      },
      onClosed: () => {
        if (cancelledRef.current) return;
        // Пользователь закрыл крестиком — возвращаемся к экрану с кнопкой повтора.
        setErrorMessage(t("topup.errors.paymentCancelled"));
        setStage("error");
      },
    });
    setStage("iframeOpen");
  }, [
    amount,
    fail,
    initiatePayment,
    lang,
    pollStatus,
    promoCode,
    returnUrl,
    t,
  ]);

  // Стартуем один раз: валидация → save tokens → /create → виджет
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    returnUrlRef.current = searchParams.get("return_url");

    if (!accessToken) {
      fail("topup.errors.missingToken");
      return;
    }
    if (!amount || Number.isNaN(amount)) {
      fail("topup.errors.missingAmount");
      return;
    }
    if (amount < FORTE_LIMITS.min) {
      fail("topup.errors.amountTooSmall");
      return;
    }
    if (amount > FORTE_LIMITS.max) {
      fail("topup.errors.amountTooLarge");
      return;
    }

    saveTokens(accessToken, refreshToken || accessToken);

    // Прячем токены из адресной строки, чтобы они не светились при копировании
    // ссылки, в истории браузера и в Referer на Forte. Сумму оставляем — она
    // видна пользователю в самом URL.
    if (typeof window !== "undefined" && window.history?.replaceState) {
      window.history.replaceState({}, "", `/pay/forte?amount=${amount}`);
    }

    void launchPayment();

    return () => {
      cancelledRef.current = true;
    };
  }, [accessToken, amount, fail, launchPayment, refreshToken, searchParams]);

  const handleRetry = useCallback(() => {
    if (retryCounterRef.current >= 3) {
      goBack();
      return;
    }
    retryCounterRef.current += 1;
    cancelledRef.current = false;
    setErrorMessage(null);
    setStage("creating");
    void launchPayment();
  }, [goBack, launchPayment]);

  const showSpinner =
    stage === "validating" ||
    stage === "creating" ||
    stage === "waitingSdk" ||
    stage === "openingWidget" ||
    stage === "iframeOpen" ||
    stage === "verifying";

  const stageLabel = (() => {
    switch (stage) {
      case "verifying":
        return t("success.verifying");
      case "openingWidget":
      case "iframeOpen":
        return t("topup.openingWidget");
      default:
        return t("topup.preparing");
    }
  })();

  const successTimestamp = useMemo(() => formatTimestamp(lang), [lang]);
  const successShortTracking = useMemo(
    () => shortenTrackingId(successInfo?.trackingId ?? null),
    [successInfo?.trackingId],
  );

  const isSuccess = stage === "success" && successInfo !== null;

  return (
    <div className={styles.page}>
      <Script
        src={FORTE_BEGATEWAY_SDK_URL}
        strategy="afterInteractive"
        onLoad={() => setSdkReady(true)}
        onReady={() => setSdkReady(true)}
      />

      <header className={styles.header}>
        <div className={styles.brand} aria-label="AZV Motors">
          <span className={styles.brandBadge} aria-hidden>
            <Image
              src="/logo-nbg.png"
              alt=""
              width={36}
              height={36}
              className={styles.brandLogo}
              priority
            />
          </span>
          <span className={styles.brandText}>
            <span className={styles.brandName}>AZV Motors</span>
            <span className={styles.brandSubtitle}>
              {isSuccess ? t("success.title") : t("topup.title")}
            </span>
          </span>
        </div>
      </header>

      <div className={styles.scroll}>
        <section className={styles.card}>
          {!isSuccess && (
            <div className={styles.amountBlock}>
              <span className={styles.amountLabel}>
                {t("topup.amountLabel")}
              </span>
              <span className={styles.amountValue}>
                {amount > 0 ? formatTenge(amount) : "—"}
              </span>
            </div>
          )}

          {showSpinner && (
            <div className={styles.statusBlock}>
              <span className={styles.spinner} aria-hidden />
              <p className={styles.statusTitle}>{stageLabel}</p>
              {stage === "verifying" && (
                <p className={styles.statusHint}>{t("success.verifyHint")}</p>
              )}
              {!sdkReady && stage === "waitingSdk" && (
                <p className={styles.statusHint}>{t("topup.preparing")}</p>
              )}
            </div>
          )}

          {isSuccess && successInfo && (
            <div className={styles.successBlock}>
              <p className={styles.receiptTitle}>{t("success.receiptTitle")}</p>
              <span className={styles.successBadge} aria-hidden>
                <MdCheck size={44} />
              </span>
              <p className={styles.successHeadline}>
                {t("success.topupSuccess")}
              </p>
              <p className={styles.successTimestamp}>{successTimestamp}</p>

              <div className={styles.successTiles}>
                {successInfo.amount > 0 && (
                  <div className={styles.successTile}>
                    <span className={styles.successTileLabel}>
                      {t("success.amountPaid")}
                    </span>
                    <span className={styles.successTileValue}>
                      {formatTenge(successInfo.amount)}
                    </span>
                  </div>
                )}

                {successInfo.bonus > 0 && (
                  <div className={styles.bonusTile}>
                    <span className={styles.bonusIcon} aria-hidden>
                      🎁
                    </span>
                    <div className={styles.bonusContent}>
                      <span className={styles.bonusLabel}>
                        {t("success.bonusReceived")}
                      </span>
                      <span className={styles.bonusValue}>
                        +{formatTenge(successInfo.bonus)}
                      </span>
                    </div>
                  </div>
                )}

                {successInfo.balance != null && (
                  <div className={styles.balanceTile}>
                    <div className={styles.balanceTextWrap}>
                      <span className={styles.balanceLabel}>
                        {t("success.newBalance")}
                      </span>
                      <span className={styles.balanceValue}>
                        {formatTenge(successInfo.balance)}
                      </span>
                    </div>
                    <span className={styles.balanceIcon} aria-hidden>
                      <MdAccountBalanceWallet size={22} />
                    </span>
                  </div>
                )}

                {successShortTracking && (
                  <div className={styles.txRow}>
                    <span>{t("success.transactionId")}</span>
                    <span className={styles.txRowValue}>
                      {successShortTracking}
                    </span>
                  </div>
                )}

                {successInfo.processing && (
                  <div className={styles.processingNote}>
                    {t("success.stillProcessing")}
                  </div>
                )}
              </div>

              <p className={styles.returnNote}>
                {t("success.returnToMobileApp")}
              </p>
              <button
                type="button"
                className={styles.cta}
                onClick={returnToAppOrWallet}
              >
                {t("success.backToApp")}
              </button>
            </div>
          )}

          {stage === "error" && (
            <div className={styles.errorBlock}>
              <span className={styles.errorIconWrap}>
                <MdErrorOutline size={28} aria-hidden />
              </span>
              <p className={styles.errorTitle}>
                {errorMessage || t("topup.errors.createFailed")}
              </p>
              <p className={styles.errorMessage}>
                {t("topup.actions.retry")}
              </p>
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.cta}
                  onClick={handleRetry}
                >
                  {t("topup.actions.retry")}
                </button>
                <button
                  type="button"
                  className={styles.ctaSecondary}
                  onClick={goBack}
                >
                  {t("topup.actions.back")}
                </button>
              </div>
            </div>
          )}

          {!isSuccess && (
            <p className={styles.secureNote}>{t("topup.secureNote")}</p>
          )}
        </section>
      </div>
    </div>
  );
}
