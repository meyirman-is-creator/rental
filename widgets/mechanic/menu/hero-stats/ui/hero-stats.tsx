"use client";

import React from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { ClipboardCheck } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type {
  User,
  UserLastInspectionStatus,
} from "@/entities/auth/me";
import styles from "./hero-stats.module.scss";

function intlLocaleForApp(locale: string): string {
  if (locale === "kz") return "kk-KZ";
  if (locale === "zh") return "zh-CN";
  if (locale === "en") return "en-US";
  return "ru-KZ";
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

function statusClassName(status: UserLastInspectionStatus): string {
  switch (status) {
    case "COMPLETED":
      return styles.subStatusCompleted;
    case "IN_PROGRESS":
      return styles.subStatusInProgress;
    case "PENDING":
      return styles.subStatusPending;
    case "CANCELLED":
      return styles.subStatusCancelled;
    default:
      return "";
  }
}

export function MechanicMenuHeroStats({ user }: { user: User | null }) {
  const t = useTranslations("common.menuStats");
  const locale = useLocale() as Locale;

  const inspectionsCount = user?.completedInspectionsCount ?? 0;
  const lastInspection = user?.lastInspection ?? null;
  const lastTimestamp =
    user?.lastInspectionEndAt ?? lastInspection?.startedAt ?? null;

  return (
    <div className={styles.row}>
      <Link href="/mechanic/inspections" className={styles.card}>
        <div className={styles.icon}>
          <ClipboardCheck size={15} strokeWidth={1.8} aria-hidden />
        </div>
        <div className={styles.body}>
          <div className={styles.eyebrow}>{t("inspectionsEyebrow")}</div>
          <div className={styles.amount}>
            {inspectionsCount}
            <span className={styles.unit}>{t("inspectionsAllCaption")}</span>
          </div>

          {lastInspection ? (
            <div className={styles.sub}>
              <span
                className={`${styles.subStatusBadge} ${statusClassName(lastInspection.status)}`}
              >
                {t(`inspectionStatus.${lastInspection.status}`)}
              </span>
              {lastInspection.carName ? (
                <>
                  <span className={styles.subSep}>·</span>
                  <span className={styles.subCar}>
                    {lastInspection.carName}
                  </span>
                </>
              ) : null}
              {lastTimestamp ? (
                <>
                  <span className={styles.subSep}>·</span>
                  <span className={styles.subMuted}>
                    {formatRelativeDate(lastTimestamp, locale)}
                  </span>
                </>
              ) : null}
            </div>
          ) : (
            <div className={styles.subHook}>{t("noInspectionsHint")}</div>
          )}
        </div>
      </Link>
    </div>
  );
}
