"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack, MdErrorOutline } from "react-icons/md";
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
  | "stillProcessing"
  | "error";

const POLL_INTERVAL_MS = 1500;
const POLL_MAX_ATTEMPTS = 20;
const SDK_WAIT_TIMEOUT_MS = 8_000;

type Lang = "ru" | "kz" | "en";

function pickLang(value: string | null): Lang {
  if (value === "ru" || value === "kz" || value === "en") return value;
  return "ru";
}

function navigateBack(returnUrl: string | null, fallback: () => void): void {
  if (returnUrl && /^https?:\/\//i.test(returnUrl)) {
    window.location.href = returnUrl;
    return;
  }
  if (returnUrl) {
    window.location.href = returnUrl;
    return;
  }
  fallback();
}

function buildSuccessUrl(opts: {
  amount: number;
  balance: number | null;
  bonus: number | null;
  trackingId: string;
  returnUrl: string | null;
  lang: Lang;
}): string {
  const params = new URLSearchParams();
  params.set("amount", String(opts.amount));
  if (opts.balance != null) params.set("balance", String(opts.balance));
  if (opts.bonus != null && opts.bonus > 0)
    params.set("bonus", String(opts.bonus));
  params.set("tracking_id", opts.trackingId);
  if (opts.returnUrl) params.set("return_url", opts.returnUrl);
  params.set("lang", opts.lang);
  return `/pay/success?${params.toString()}`;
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

  const startedRef = useRef(false);
  const cancelledRef = useRef(false);
  const trackingRef = useRef<string | null>(null);
  const retryCounterRef = useRef(0);

  const { initiatePayment } = useFortePayment({ fromWebview: false });

  const goBack = useCallback(() => {
    navigateBack(returnUrl, () => router.replace("/client/wallet"));
  }, [returnUrl, router]);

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
            const url = buildSuccessUrl({
              amount: result.amount ?? amount,
              balance: result.balance ?? null,
              bonus: result.bonus ?? 0,
              trackingId,
              returnUrl,
              lang,
            });
            router.replace(url);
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
      const url = buildSuccessUrl({
        amount,
        balance: null,
        bonus: 0,
        trackingId,
        returnUrl,
        lang,
      });
      router.replace(`${url}&processing=1`);
    },
    [amount, fail, lang, returnUrl, router],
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
      returnUrl: returnUrl && /^https?:\/\//i.test(returnUrl)
        ? returnUrl
        : undefined,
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
    // ссылки, в истории браузера и в Referer на Forte.
    if (typeof window !== "undefined" && window.history?.replaceState) {
      window.history.replaceState({}, "", "/pay/forte");
    }

    void launchPayment();

    return () => {
      cancelledRef.current = true;
    };
  }, [accessToken, amount, fail, launchPayment, refreshToken]);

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

  return (
    <div className={styles.page}>
      <Script
        src={FORTE_BEGATEWAY_SDK_URL}
        strategy="afterInteractive"
        onLoad={() => setSdkReady(true)}
        onReady={() => setSdkReady(true)}
      />

      <header className={styles.header}>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={goBack}
          aria-label={t("back")}
        >
          <MdArrowBack size={22} aria-hidden />
        </button>
        <h1 className={styles.headerTitle}>{t("topup.title")}</h1>
      </header>

      <div className={styles.scroll}>
        <section className={styles.card}>
          <div className={styles.amountBlock}>
            <span className={styles.amountLabel}>{t("topup.amountLabel")}</span>
            <span className={styles.amountValue}>
              {amount > 0 ? formatTenge(amount) : "—"}
            </span>
          </div>

          {showSpinner && (
            <div className={styles.statusBlock}>
              <span className={styles.spinner} aria-hidden />
              <p className={styles.statusTitle}>{stageLabel}</p>
              {!sdkReady && stage === "waitingSdk" && (
                <p className={styles.statusHint}>{t("topup.preparing")}</p>
              )}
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

          <p className={styles.secureNote}>{t("topup.secureNote")}</p>
        </section>
      </div>
    </div>
  );
}
