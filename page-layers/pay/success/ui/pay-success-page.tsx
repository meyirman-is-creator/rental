"use client";

import React, { useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  MdArrowBack,
  MdAccountBalanceWallet,
  MdCheck,
} from "react-icons/md";
import { formatTenge } from "@/features/client/wallet";
import styles from "./pay-success-page.module.scss";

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

export function PaySuccessPage() {
  const t = useTranslations("pay");
  const router = useRouter();
  const searchParams = useSearchParams();

  const amount = parseInt(searchParams.get("amount") || "0", 10);
  const balanceParam = searchParams.get("balance");
  const balance =
    balanceParam !== null && balanceParam !== ""
      ? Number(balanceParam)
      : null;
  const bonus = parseInt(searchParams.get("bonus") || "0", 10);
  const trackingId = searchParams.get("tracking_id");
  const returnUrl = searchParams.get("return_url");
  const isProcessing = searchParams.get("processing") === "1";
  const lang = searchParams.get("lang") || "ru";

  const timestamp = useMemo(() => formatTimestamp(lang), [lang]);
  const shortTracking = useMemo(
    () => shortenTrackingId(trackingId),
    [trackingId],
  );

  const handleBack = useCallback(() => {
    if (returnUrl && /^https?:\/\//i.test(returnUrl)) {
      window.location.href = returnUrl;
      return;
    }
    if (returnUrl) {
      window.location.href = returnUrl;
      return;
    }
    if (typeof window !== "undefined") {
      window.close();
      window.setTimeout(() => router.replace("/client/wallet"), 200);
    }
  }, [returnUrl, router]);

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <section className={styles.card}>
          <div className={styles.head}>
            <span className={styles.checkBadge} aria-hidden>
              <MdCheck size={44} />
            </span>
            <h1 className={styles.title}>{t("success.title")}</h1>
            <p className={styles.timestamp}>{timestamp}</p>
          </div>

          <div className={styles.body}>
            {amount > 0 && (
              <div className={styles.tile}>
                <span className={styles.tileLabel}>
                  {t("success.amountPaid")}
                </span>
                <span className={styles.tileValue}>{formatTenge(amount)}</span>
              </div>
            )}

            {bonus > 0 && (
              <div className={styles.bonusTile}>
                <span className={styles.bonusIcon} aria-hidden>
                  🎁
                </span>
                <div className={styles.bonusContent}>
                  <span className={styles.bonusLabel}>
                    {t("success.bonusReceived")}
                  </span>
                  <span className={styles.bonusValue}>
                    +{formatTenge(bonus)}
                  </span>
                </div>
              </div>
            )}

            {balance != null && (
              <div className={styles.balanceTile}>
                <div className={styles.balanceTextWrap}>
                  <span className={styles.balanceLabel}>
                    {t("success.newBalance")}
                  </span>
                  <span className={styles.balanceValue}>
                    {formatTenge(balance)}
                  </span>
                </div>
                <span className={styles.balanceIcon} aria-hidden>
                  <MdAccountBalanceWallet size={22} />
                </span>
              </div>
            )}

            {shortTracking && (
              <div className={styles.txRow}>
                <span>{t("success.transactionId")}</span>
                <span className={styles.txRowValue}>{shortTracking}</span>
              </div>
            )}

            {isProcessing && (
              <div className={styles.processingNote}>
                {t("success.stillProcessing")}
              </div>
            )}
          </div>

          <div className={styles.footer}>
            <button
              type="button"
              className={styles.cta}
              onClick={handleBack}
            >
              <MdArrowBack size={20} aria-hidden />
              <span>{t("success.back")}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
