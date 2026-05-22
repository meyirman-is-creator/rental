"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/shared/lib/hooks";
import {
  selectRentalCarId,
  selectRentalBalance,
  selectRentalSelectedTariff,
} from "@/entities/client/rental";
import { Car } from "@/entities/client/vehicle";
import { formatPrice } from "@/shared/lib/utils";
import { getImageUrl } from "@/shared/utils/imageUtils";
import {
  MdLocationOn,
  MdPhone,
  MdChevronRight,
  MdChevronLeft,
  MdArrowBack,
  MdBatteryChargingFull,
  MdLocalGasStation,
} from "react-icons/md";
import styles from "./booking-feature.module.scss";

const FREE_WAIT_SECONDS = 15 * 60;
const DEPOSIT = 5000;

export function BookingFeature() {
  const router = useRouter();
  const carId = useAppSelector(selectRentalCarId);
  const balance = useAppSelector(selectRentalBalance);
  const selectedTariff = useAppSelector(selectRentalSelectedTariff);
  const vehicles = useAppSelector((s) => s.vehicles.vehicles);
  const car: Car | undefined = vehicles.find((v) => v.id === carId);

  const handleBackToMap = useCallback(() => {
    router.push("/client/vehicles/map");
  }, [router]);

  const [remaining, setRemaining] = useState(FREE_WAIT_SECONDS);

  useEffect(() => {
    if (remaining <= 0) return;
    const id = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(id);
  }, [remaining]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const pad = (n: number) => String(n).padStart(2, "0");

  const [slideIdx, setSlideIdx] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const photoUrls = useMemo(
    () => (car?.photos ?? []).map((p) => getImageUrl(p)).filter(Boolean) as string[],
    [car?.photos]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.children[slideIdx] as HTMLElement | undefined;
    slide?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [slideIdx]);

  if (!car) {
    return <div className={styles.booking}><div className={styles.loadingState}>Loading...</div></div>;
  }

  const fuelLabel = `${Math.round(car.fuel_level ?? 0)}%`;
  const openPrice = car.open_price;

  const totalCostByTariff =
    selectedTariff === "hour"
      ? car.price_per_hour * Math.max(1, car.hourly_min_hours ?? 1) + DEPOSIT + openPrice
      : selectedTariff === "day"
        ? car.price_per_day + DEPOSIT + openPrice
        : car.price_per_minute * 15 + DEPOSIT + openPrice;

  return (
    <div className={styles.booking}>
      {/* Timer bar */}
      <div className={styles.timerBar}>
        <span className={styles.timerLabel}>Бесплатное ожидание</span>
        <span className={styles.timerValue}>{pad(minutes)}:{pad(seconds)}</span>
      </div>

      {/* Main card */}
      <div className={styles.card}>
        {/* Car header — pinned */}
        <div className={styles.cardHeader}>
          <button
            type="button"
            className={styles.backToMapBtn}
            onClick={handleBackToMap}
            aria-label="Назад к карте"
          >
            <MdArrowBack size={24} />
          </button>
          <h2 className={styles.carName}>{car.name}</h2>
          <div className={styles.badges}>
            <span className={styles.badge}>
              {car.body_type === "ELECTRIC" ? (
                <MdBatteryChargingFull size={14} />
              ) : (
                <MdLocalGasStation size={14} />
              )}
              {fuelLabel}
            </span>
            <span className={styles.badge}>{car.plate_number}</span>
          </div>
        </div>

        {/* Scrollable body */}
        <div className={styles.cardBody}>
        {/* Photo slider */}
        {photoUrls.length > 0 && (
          <div className={styles.slider}>
            <div className={styles.sliderTrack} ref={trackRef}>
              {photoUrls.map((url, i) => (
                <div key={i} className={styles.sliderSlide}>
                  <img src={url} alt={`${car.name} ${i + 1}`} className={styles.sliderImg} draggable={false} />
                </div>
              ))}
            </div>
            {photoUrls.length > 1 && (
              <>
                <button
                  type="button"
                  className={`${styles.sliderBtn} ${styles.sliderBtnLeft}`}
                  onClick={() => setSlideIdx((i) => (i - 1 + photoUrls.length) % photoUrls.length)}
                >
                  <MdChevronLeft size={24} />
                </button>
                <button
                  type="button"
                  className={`${styles.sliderBtn} ${styles.sliderBtnRight}`}
                  onClick={() => setSlideIdx((i) => (i + 1) % photoUrls.length)}
                >
                  <MdChevronRight size={24} />
                </button>
                <div className={styles.sliderDots}>
                  {photoUrls.map((_, i) => (
                    <span
                      key={i}
                      className={`${styles.sliderDot} ${i === slideIdx ? styles.sliderDotActive : ""}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Additional */}
        <div className={styles.section}>
          <span className={styles.sectionTitle}>Дополнительно</span>
          <div className={styles.linksList}>
            <a
              className={styles.linkRow}
              href={
                car.latitude && car.longitude
                  ? `https://2gis.kz/almaty/geo/${car.longitude},${car.latitude}`
                  : "#"
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              <MdLocationOn size={20} className={styles.linkIcon} />
              <span className={styles.linkText}>Местоположение авто</span>
              <MdChevronRight size={20} className={styles.linkArrow} />
            </a>
            <div className={styles.linkDivider} />
            <a href="tel:+77027227583" className={styles.linkRow}>
              <MdPhone size={20} className={styles.linkIcon} />
              <span className={styles.linkText}>Связаться с поддержкой</span>
              <MdChevronRight size={20} className={styles.linkArrow} />
            </a>
          </div>
        </div>

        {/* Balance + top-up */}
        <div className={styles.section}>
          <div className={styles.balanceRow}>
            <div className={styles.balanceInfo}>
              <span className={styles.balanceLabel}>Ваш баланс</span>
              <span className={styles.balanceValue}>{formatPrice(balance)}</span>
            </div>
            <button type="button" className={styles.topUpBtn}>Пополнить</button>
          </div>
        </div>

        {/* Cost breakdown — зависит от выбранного тарифа */}
        <div className={styles.section}>
          <span className={styles.sectionTitle}>Текущий тариф</span>
          <div className={styles.breakdown}>
            {selectedTariff === "minute" && (
              <div className={styles.breakdownRow}>
                <span>Поминутный тариф</span>
                <span className={styles.breakdownValue}>{formatPrice(car.price_per_minute)}/мин</span>
              </div>
            )}
            {selectedTariff === "hour" && (
              <>
                <div className={styles.breakdownRow}>
                  <span>Почасовой тариф</span>
                  <span className={styles.breakdownValue}>{formatPrice(car.price_per_hour)}/час</span>
                </div>
                <div className={styles.breakdownRow}>
                  <span>Минимальная аренда</span>
                  <span className={styles.breakdownValue}>
                    {Math.max(1, car.hourly_min_hours ?? 1)} ч
                  </span>
                </div>
              </>
            )}
            {selectedTariff === "day" && (
              <>
                <div className={styles.breakdownRow}>
                  <span>Суточный тариф</span>
                  <span className={styles.breakdownValue}>{formatPrice(car.price_per_day)}/день</span>
                </div>
                <div className={styles.breakdownRow}>
                  <span>Минимальная аренда</span>
                  <span className={styles.breakdownValue}>1 сут</span>
                </div>
              </>
            )}
            <div className={styles.breakdownRow}>
              <span>Открытие двери</span>
              <span className={styles.breakdownValue}>{formatPrice(openPrice)}</span>
            </div>
            <div className={styles.breakdownRow}>
              <span>Залог</span>
              <span className={styles.breakdownValue}>{formatPrice(DEPOSIT)}</span>
            </div>
          </div>
          <div className={styles.breakdownTotal}>
            <span>К оплате при старте</span>
            <span className={styles.breakdownTotalValue}>{formatPrice(totalCostByTariff)}</span>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
