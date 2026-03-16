"use client";

import { useAppSelector } from "@/shared/lib/hooks";
import { selectRentalCarId } from "@/entities/rental";
import { Car } from "@/shared/types/car";
import { formatPrice } from "@/shared/lib/utils";
import {
  MdAccessTime,
  MdLocalGasStation,
  MdSpeed,
  MdCalendarMonth,
  MdBatteryChargingFull,
} from "react-icons/md";
import styles from "./booking-feature.module.scss";

export function BookingFeature() {
  const carId = useAppSelector(selectRentalCarId);
  const vehicles = useAppSelector((s) => s.vehicles.vehicles);
  const car: Car | undefined = vehicles.find((v) => v.id === carId);

  if (!car) {
    return <div className={styles.booking}>Loading car info...</div>;
  }

  const photoUrl = car.photos?.[0]
    ? car.photos[0].startsWith("http")
      ? car.photos[0]
      : `${process.env.NEXT_PUBLIC_API_BASE_URL || ""}${car.photos[0]}`
    : null;

  return (
    <div className={styles.booking}>
      <div className={styles.carCard}>
        <div className={styles.carImageWrap}>
          {photoUrl && (
            <img src={photoUrl} alt={car.name} className={styles.carImage} />
          )}
          <span className={styles.statusBadge}>Забронировано</span>
        </div>
        <div className={styles.carInfo}>
          <h2 className={styles.carName}>{car.name}</h2>
          <div className={styles.carMeta}>
            <span>{car.plate_number}</span>
            <span className={styles.metaDot} />
            <span>{car.color ?? "—"}</span>
            <span className={styles.metaDot} />
            <span>{car.year}</span>
          </div>

          <div className={styles.specsGrid}>
            <div className={styles.specItem}>
              <MdSpeed size={20} className={styles.specIcon} />
              <div className={styles.specText}>
                <span className={styles.specLabel}>Двигатель</span>
                <span className={styles.specValue}>
                  {car.body_type === "ELECTRIC"
                    ? "Электро"
                    : `${car.engine_volume ?? "—"} л`}
                </span>
              </div>
            </div>
            <div className={styles.specItem}>
              {car.body_type === "ELECTRIC" ? (
                <MdBatteryChargingFull size={20} className={styles.specIcon} />
              ) : (
                <MdLocalGasStation size={20} className={styles.specIcon} />
              )}
              <div className={styles.specText}>
                <span className={styles.specLabel}>
                  {car.body_type === "ELECTRIC" ? "Заряд" : "Топливо"}
                </span>
                <span className={styles.specValue}>
                  {car.fuel_level != null
                    ? `${Math.round(car.fuel_level)}%`
                    : "—"}
                </span>
              </div>
            </div>
            <div className={styles.specItem}>
              <MdCalendarMonth size={20} className={styles.specIcon} />
              <div className={styles.specText}>
                <span className={styles.specLabel}>Год</span>
                <span className={styles.specValue}>{car.year}</span>
              </div>
            </div>
            <div className={styles.specItem}>
              <MdAccessTime size={20} className={styles.specIcon} />
              <div className={styles.specText}>
                <span className={styles.specLabel}>Класс</span>
                <span className={styles.specValue}>{car.auto_class ?? "—"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.priceSection}>
        <h3 className={styles.priceTitle}>Тарифы</h3>
        {car.minutes_tariff_enabled && (
          <div className={styles.priceRow}>
            <span className={styles.priceLabel}>За минуту</span>
            <span className={styles.priceValue}>
              {formatPrice(car.price_per_minute)}
            </span>
          </div>
        )}
        {car.hourly_tariff_enabled && (
          <div className={styles.priceRow}>
            <span className={styles.priceLabel}>За час</span>
            <span className={styles.priceValue}>
              {formatPrice(car.price_per_hour)}
            </span>
          </div>
        )}
        <div className={styles.priceRow}>
          <span className={styles.priceLabel}>За сутки</span>
          <span className={styles.priceValue}>
            {formatPrice(car.price_per_day)}
          </span>
        </div>
        <div className={styles.priceRow}>
          <span className={styles.priceLabel}>Открытие</span>
          <span className={styles.priceValue}>
            {formatPrice(car.open_price)}
          </span>
        </div>
      </div>

      <div className={styles.waitingCard}>
        <div className={styles.waitingIcon}>
          <MdAccessTime size={24} />
        </div>
        <div className={styles.waitingText}>
          <span className={styles.waitingTitle}>Ожидание подтверждения</span>
          <span className={styles.waitingDesc}>
            Бронирование обрабатывается, пожалуйста подождите
          </span>
        </div>
      </div>
    </div>
  );
}
