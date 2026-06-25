"use client";

import { MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RentRoute } from "@/entities/client/rent/drive";
import styles from "./route-sheet.module.scss";

interface Props {
  route: RentRoute | null;
}

function formatDuration(seconds: number, t: ReturnType<typeof useTranslations>) {
  if (seconds < 60) return `${seconds} ${t("route.secondsSuffix")}`;
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m} ${t("route.minutesSuffix")}`;
  const h = Math.floor(m / 60);
  const remM = m % 60;
  return `${h}${t("route.hoursSuffix")} ${remM}${t("route.minutesSuffix")}`;
}

// Путевой лист: точки, дистанция, время в пути, бензин (старт→конец).
// Без карты — карта на отдельном экране (выходит за рамки CP9b).
export function RouteSheet({ route }: Props) {
  const t = useTranslations("clientRentDrive");

  if (!route) {
    return (
      <section className={styles.card}>
        <header className={styles.head}>
          <MapPin size={16} aria-hidden />
          <h2 className={styles.title}>{t("route.title")}</h2>
        </header>
        <p className={styles.unavailable}>{t("route.unavailable")}</p>
      </section>
    );
  }

  const kmTotal = (route.total_meters / 1000).toFixed(1);
  const fuelDelta =
    route.fuel_start !== null && route.fuel_end !== null
      ? Math.max(0, route.fuel_start - route.fuel_end)
      : null;

  return (
    <section className={styles.card}>
      <header className={styles.head}>
        <MapPin size={16} aria-hidden />
        <h2 className={styles.title}>{t("route.title")}</h2>
        <span className={styles.status}>
          {route.points.length} {t("route.pointsSuffix")}
        </span>
      </header>
      <div className={styles.grid}>
        <div className={styles.metric}>
          <span>{t("route.distance")}</span>
          <strong>{kmTotal} {t("route.kmSuffix")}</strong>
        </div>
        <div className={styles.metric}>
          <span>{t("route.duration")}</span>
          <strong>{formatDuration(route.total_seconds, t)}</strong>
        </div>
        {fuelDelta !== null && (
          <div className={styles.metric}>
            <span>{t("route.fuel")}</span>
            <strong>−{fuelDelta.toFixed(1)} %</strong>
          </div>
        )}
      </div>
    </section>
  );
}
