"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  fetchMechanicCarById,
  type MechanicCar,
} from "@/entities/mechanic/car";
import { useStartInspection } from "@/features/mechanic/inspection";
import { useMechanicHeaderTitle } from "@/features/mechanic/shared";
import styles from "./mechanic-car-detail-page.module.scss";

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString();
}

export function MechanicCarDetailPage({ carId }: { carId: string }) {
  const t = useTranslations("mechanicCarDetail");
  const router = useRouter();

  const [car, setCar] = useState<MechanicCar | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { start, pending: starting } = useStartInspection();

  useMechanicHeaderTitle(t("title"));

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMechanicCarById(carId);
      setCar(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [carId]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleStart = useCallback(async () => {
    const inspectionId = await start(carId);
    if (inspectionId) {
      router.push(`/mechanic/inspections/${inspectionId}`);
    }
  }, [start, carId, router]);

  const handleOpenOnMap = useCallback(() => {
    router.push("/mechanic/map");
  }, [router]);

  if (loading) {
    return <div className={styles.loading}>{t("loading")}</div>;
  }

  if (error || !car) {
    return (
      <div className={styles.error}>
        <div>{error ?? t("error")}</div>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnSecondary}`}
          onClick={() => void load()}
        >
          {t("retry")}
        </button>
      </div>
    );
  }

  const lastInspection = formatDate(car.lastInspectionAt);

  return (
    <div className={styles.wrapper}>
      <section className={styles.section}>
        {car.plate ? (
          <div className={styles.row}>
            <span className={styles.rowLabel}>{t("fields.plate")}</span>
            <span className={styles.rowValue}>{car.plate}</span>
          </div>
        ) : null}
        {(car.brand || car.model) ? (
          <div className={styles.row}>
            <span className={styles.rowLabel}>{t("fields.model")}</span>
            <span className={styles.rowValue}>
              {[car.brand, car.model].filter(Boolean).join(" ")}
            </span>
          </div>
        ) : null}
        {car.vin ? (
          <div className={styles.row}>
            <span className={styles.rowLabel}>{t("fields.vin")}</span>
            <span className={styles.rowValue}>{car.vin}</span>
          </div>
        ) : null}
        {car.fuelLevel != null ? (
          <div className={styles.row}>
            <span className={styles.rowLabel}>{t("fields.fuelLevel")}</span>
            <span className={styles.rowValue}>{car.fuelLevel}%</span>
          </div>
        ) : null}
        {car.mileage != null ? (
          <div className={styles.row}>
            <span className={styles.rowLabel}>{t("fields.mileage")}</span>
            <span className={styles.rowValue}>{car.mileage}</span>
          </div>
        ) : null}
        {lastInspection ? (
          <div className={styles.row}>
            <span className={styles.rowLabel}>{t("fields.lastInspection")}</span>
            <span className={styles.rowValue}>{lastInspection}</span>
          </div>
        ) : null}
      </section>

      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnSecondary}`}
          onClick={handleOpenOnMap}
        >
          {t("actions.openOnMap")}
        </button>
        <button
          type="button"
          className={styles.btn}
          onClick={handleStart}
          disabled={starting}
        >
          {t("actions.startInspection")}
        </button>
      </div>
    </div>
  );
}
