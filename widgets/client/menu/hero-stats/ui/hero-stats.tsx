"use client";

import React from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { Wallet, Car, Plus } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { User } from "@/entities/auth/me";
import styles from "./hero-stats.module.scss";

function intlLocaleForApp(locale: string): string {
  if (locale === "kz") return "kk-KZ";
  if (locale === "zh") return "zh-CN";
  if (locale === "en") return "en-US";
  return "ru-KZ";
}

function formatTenge(amount: number, locale: string): string {
  const formatted = new Intl.NumberFormat(intlLocaleForApp(locale), {
    maximumFractionDigits: 0,
    useGrouping: false,
  }).format(Math.abs(amount));
  const sign = amount < 0 ? "−" : "";
  return `${sign}${formatted}`;
}

function formatRelativeDate(iso: string, locale: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const startOfThat = new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate(),
  ).getTime();
  const diffDays = Math.round((startOfToday - startOfThat) / oneDayMs);

  const time = d.toLocaleTimeString(intlLocaleForApp(locale), {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (diffDays === 0) {
    if (locale === "kz") return `бүгін, ${time}`;
    if (locale === "en") return `today, ${time}`;
    if (locale === "zh") return `今天 ${time}`;
    return `сегодня, ${time}`;
  }
  if (diffDays === 1) {
    if (locale === "kz") return `кеше, ${time}`;
    if (locale === "en") return `yesterday, ${time}`;
    if (locale === "zh") return `昨天 ${time}`;
    return `вчера, ${time}`;
  }
  const date = d.toLocaleDateString(intlLocaleForApp(locale), {
    day: "2-digit",
    month: "short",
  });
  return `${date}, ${time}`;
}

export function MenuHeroStats({ user }: { user: User | null }) {
  const t = useTranslations("common.menuStats");
  const locale = useLocale() as Locale;

  const balance = user?.effectiveBalance ?? 0;
  const tripsCount = user?.completedTripsCount ?? 0;
  const lastTx = user?.lastTransaction ?? null;
  const lastTripEnd = user?.lastTripEndAt ?? null;

  const balanceClassName =
    balance < 0
      ? styles.amtNegative
      : balance > 0
        ? styles.amtPositive
        : styles.amtZero;

  return (
    <div className={styles.row}>
      <Link
        href="/client/wallet"
        className={`${styles.card} ${styles.cardAccent}`}
      >
        <div className={`${styles.icon} ${styles.iconAccent}`}>
          <Wallet size={15} strokeWidth={1.8} aria-hidden />
        </div>
        <div className={styles.body}>
          <div className={styles.eyebrow}>{t("walletEyebrow")}</div>
          <div className={`${styles.amount} ${balanceClassName}`}>
            {formatTenge(balance, locale)}
            <span className={styles.unit}>₸</span>
          </div>
          {balance <= 0 ? (
            <div className={styles.subHook}>
              <span className={styles.hookDot} aria-hidden />
              {t("noTxHint")}
            </div>
          ) : lastTx ? (
            <div className={styles.sub}>
              <span
                className={
                  lastTx.direction === "credit"
                    ? styles.deltaPositive
                    : styles.deltaNegative
                }
              >
                {`${lastTx.direction === "credit" ? "+" : "−"}${Math.round(Math.abs(lastTx.amount))}₸`}
              </span>
              <span className={styles.subSep}>·</span>
              <span className={styles.subMuted}>
                {lastTx.direction === "credit"
                  ? t("lastTopup")
                  : t("lastDebit")}
              </span>
            </div>
          ) : (
            <div className={styles.subHook}>
              <span className={styles.hookDot} aria-hidden />
              {t("noTxHint")}
            </div>
          )}
        </div>
        {balance <= 0 ? (
          <span className={styles.cta} aria-hidden>
            <Plus size={14} strokeWidth={2.2} />
          </span>
        ) : null}
      </Link>

      <Link href="/client/trips" className={styles.card}>
        <div className={styles.icon}>
          <Car size={15} strokeWidth={1.8} aria-hidden />
        </div>
        <div className={styles.body}>
          <div className={styles.eyebrow}>{t("tripsEyebrow")}</div>
          <div className={`${styles.amount} ${styles.amountWithGap}`}>
            {tripsCount}
            <span className={styles.unit}>{t("tripsAllCaption")}</span>
          </div>
          {tripsCount > 0 && lastTripEnd ? (
            <div className={styles.sub}>
              <span className={styles.subMuted}>
                {t("lastTripPrefix")} · {formatRelativeDate(lastTripEnd, locale)}
              </span>
            </div>
          ) : (
            <div className={styles.subHook}>
              <span className={styles.hookDot} aria-hidden />
              {t("noTripsHint")}
            </div>
          )}
        </div>
      </Link>
    </div>
  );
}
