"use client";

import { useState, useEffect } from "react";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectRental, selectRentalCarId } from "@/entities/client/rental";
import { useRentalNavigation } from "@/entities/client/rental/hooks/useRentalNavigation";
import { Car } from "@/entities/client/vehicle";
import { formatPrice } from "@/shared/lib/utils";
import {
  MdPhone,
  MdLocationOn,
  MdLock,
  MdLockOpen,
} from "react-icons/md";
import styles from "./active-rental-feature.module.scss";

export function ActiveRentalFeature() {
  const rental = useAppSelector(selectRental);
  const carId = useAppSelector(selectRentalCarId);
  const vehicles = useAppSelector((s) => s.vehicles.vehicles);
  const car: Car | undefined = vehicles.find((v) => v.id === carId);
  const { goToNextStage } = useRentalNavigation();

  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;
  const pad = (n: number) => String(n).padStart(2, "0");

  const pricePerMinute = car?.price_per_minute ?? 0;
  const currentCost = Math.floor(elapsed / 60) * pricePerMinute;

  const photoUrl =
    car?.photos?.[0]?.startsWith("http")
      ? car.photos[0]
      : car?.photos?.[0]
        ? `${process.env.NEXT_PUBLIC_API_BASE_URL || ""}${car.photos[0]}`
        : null;

  return (
    <div className={styles.activeRental}>
      <div className={styles.timerCard}>
        <span className={styles.timerLabel}>Время аренды</span>
        <div className={styles.timerValue}>
          {pad(hours)}:{pad(minutes)}
          <span className={styles.timerUnit}>:{pad(seconds)}</span>
        </div>
        <div className={styles.costRow}>
          <span className={styles.costLabel}>Стоимость:</span>
          <span className={styles.costValue}>{formatPrice(currentCost)}</span>
        </div>
      </div>

      {car && (
        <div className={styles.carInfoCard}>
          {photoUrl && (
            <img src={photoUrl} alt={car.name} className={styles.carThumb} />
          )}
          <div className={styles.carDetails}>
            <h3 className={styles.carName}>{car.name}</h3>
            <span className={styles.carPlate}>{car.plate_number}</span>
          </div>
          <span className={styles.statusPill}>В аренде</span>
        </div>
      )}

      <div className={styles.actionsGrid}>
        <button className={styles.actionCard}>
          <div className={styles.actionIcon}>
            <MdLockOpen size={20} />
          </div>
          <span className={styles.actionLabel}>Открыть</span>
        </button>
        <button className={styles.actionCard}>
          <div className={styles.actionIcon}>
            <MdLock size={20} />
          </div>
          <span className={styles.actionLabel}>Закрыть</span>
        </button>
        <button className={styles.actionCard}>
          <div className={styles.actionIcon}>
            <MdLocationOn size={20} />
          </div>
          <span className={styles.actionLabel}>Где авто</span>
        </button>
        <a href="tel:+77027227583" className={styles.actionCard}>
          <div className={styles.actionIcon}>
            <MdPhone size={20} />
          </div>
          <span className={styles.actionLabel}>Поддержка</span>
        </a>
      </div>

      <button className={styles.finishButton} onClick={goToNextStage}>
        Завершить аренду
      </button>
    </div>
  );
}
