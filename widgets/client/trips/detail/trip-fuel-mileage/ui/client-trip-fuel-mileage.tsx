"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { ClientTripFuelDetail, ClientTripMileageDetail } from "@/entities/client/trip/detail";
import { formatClientTripMoney } from "@/features/client/trips/detail";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

interface ClientTripFuelMileageProps {
  fuel: ClientTripFuelDetail;
  mileage: ClientTripMileageDetail;
}

function litersLabel(
  v: number | null | undefined,
  suffix: string,
): string {
  if (v == null || !Number.isFinite(v)) return "—";
  return `${Number(v).toFixed(2)} ${suffix}`;
}

export function ClientTripFuelMileage({ fuel, mileage }: ClientTripFuelMileageProps) {
  const t = useTranslations("clientTripDetail");

  const hasFuel =
    fuel.fuel_before != null ||
    fuel.fuel_after != null ||
    fuel.fuel_after_main_tariff != null ||
    fuel.fuel_fee > 0;

  const hasMileage =
    mileage.mileage_before != null ||
    mileage.mileage_after != null ||
    mileage.driven_km != null;

  if (!hasFuel && !hasMileage) return null;

  return (
    <section className={styles.summarySection}>
      <h3 className={styles.summaryTitle}>{t("fuelMileage.title")}</h3>
      <div className={styles.summaryCard}>
        {hasFuel && (
          <>
            <div className={styles.summaryRow}>
              <span className={styles.summaryLabel}>{t("fuelMileage.fuelBefore")}</span>
              <span className={styles.summaryValue}>
                {litersLabel(fuel.fuel_before, t("fuelMileage.litersSuffix"))}
              </span>
            </div>
            <div className={styles.summaryRow}>
              <span className={styles.summaryLabel}>{t("fuelMileage.fuelAfter")}</span>
              <span className={styles.summaryValue}>
                {litersLabel(fuel.fuel_after, t("fuelMileage.litersSuffix"))}
              </span>
            </div>
            {fuel.fuel_after_main_tariff != null && (
              <div className={styles.summaryRow}>
                <span className={styles.summaryLabel}>
                  {t("fuelMileage.fuelAfterMainTariff")}
                </span>
                <span className={styles.summaryValue}>
                  {litersLabel(
                    fuel.fuel_after_main_tariff,
                    t("fuelMileage.litersSuffix"),
                  )}
                </span>
              </div>
            )}
            {fuel.fuel_fee > 0 && (
              <div className={styles.summaryRow}>
                <span className={styles.summaryLabel}>{t("fuelMileage.fuelFee")}</span>
                <span className={styles.summaryValue}>
                  {formatClientTripMoney(fuel.fuel_fee)}
                </span>
              </div>
            )}
          </>
        )}

        {hasFuel && hasMileage && <div className={styles.infoDivider} />}

        {hasMileage && (
          <>
            <div className={styles.summaryRow}>
              <span className={styles.summaryLabel}>{t("fuelMileage.mileageBefore")}</span>
              <span className={styles.summaryValue}>
                {mileage.mileage_before != null
                  ? t("fuelMileage.kmValue", { n: mileage.mileage_before })
                  : "—"}
              </span>
            </div>
            <div className={styles.summaryRow}>
              <span className={styles.summaryLabel}>{t("fuelMileage.mileageAfter")}</span>
              <span className={styles.summaryValue}>
                {mileage.mileage_after != null
                  ? t("fuelMileage.kmValue", { n: mileage.mileage_after })
                  : "—"}
              </span>
            </div>
            {mileage.driven_km != null && (
              <div className={styles.summaryRow}>
                <span className={styles.summaryLabel}>{t("fuelMileage.drivenKm")}</span>
                <span className={styles.summaryValue}>
                  {t("fuelMileage.kmValue", { n: mileage.driven_km })}
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
