"use client";

import React, { useState, useCallback } from "react";
import {
  MdClose,
  MdKeyboardArrowUp,
  MdKeyboardArrowDown,
  MdChevronRight,
  MdLocalGasStation,
  MdAccessTime,
  MdInfoOutline,
  MdLocationOn,
  MdLocalShipping,
  MdBadge,
  MdAccountBalanceWallet,
  MdVerified,
  MdPhone,
  MdLocalParking,
  MdBatteryChargingFull,
} from "react-icons/md";
import { Car } from "@/shared/types/car";
import { formatPrice } from "@/shared/lib/utils";
import {
  ClientMapCalcTrip,
  ClientMapOpenUserAgreement,
  type TariffType,
} from "@/features/client-map-page";
import { ClientMapPhotoSlider } from "./client-map-photo-slider";
import styles from "@/page-layers/client-map/ui/client-map-page.module.scss";

const TARIFF_LABELS: Record<TariffType, string> = {
  minute: "Минута",
  hour: "Час",
  day: "День",
};

const DRIVE_TYPE_LABELS: Record<number, string> = {
  1: "Передний",
  2: "Задний",
  3: "Полноприводный",
};

const BODY_TYPE_LABELS: Record<string, string> = {
  SEDAN: "Седан",
  SUV: "Внедорожник",
  CROSSOVER: "Кроссовер",
  COUPE: "Купе",
  HATCHBACK: "Хэтчбек",
  CONVERTIBLE: "Кабриолет",
  WAGON: "Универсал",
  MINIBUS: "Минивэн",
  ELECTRIC: "Электро",
};

export function ClientMapCarBottomSheet({
  car,
  onClose,
  expanded,
  onExpandToggle,
}: {
  car: Car;
  onClose: () => void;
  expanded: boolean;
  onExpandToggle: () => void;
}) {
  const [tariff, setTariff] = useState<TariffType>("minute");
  const [totalPrice, setTotalPrice] = useState(0);
  const [userAgreementOpen, setUserAgreementOpen] = useState(false);

  const handleTotalChange = useCallback((t: number) => setTotalPrice(t), []);

  const handleTariffClick = useCallback(
    (t: TariffType) => {
      setTariff(t);
      if (!expanded) onExpandToggle();
    },
    [expanded, onExpandToggle]
  );

  const tariffPrice: Record<TariffType, number> = {
    minute: car.price_per_minute,
    hour: car.price_per_hour,
    day: car.price_per_day,
  };

  return (
    <div
      className={`${styles.bottomSheet} ${expanded ? styles.bottomSheetExpanded : ""}`}
    >
      <div className={styles.bottomSheetTop}>
        <button
          type="button"
          className={styles.sheetExpandBtn}
          onClick={onExpandToggle}
          aria-label={expanded ? "Свернуть" : "Развернуть"}
        >
          {expanded ? (
            <MdKeyboardArrowDown size={28} aria-hidden />
          ) : (
            <MdKeyboardArrowUp size={28} aria-hidden />
          )}
        </button>
        <button
          type="button"
          className={styles.bottomSheetClose}
          onClick={onClose}
          aria-label="Закрыть"
        >
          <MdClose size={24} aria-hidden />
        </button>
      </div>

      <div className={styles.bottomSheetContent}>
        {car.photos && car.photos.length > 0 && (
          <ClientMapPhotoSlider photos={car.photos} name={car.name} />
        )}

        <div className={styles.sheetStickyHeader}>
          <div className={styles.sheetHeader}>
            <h3 className={styles.sheetCarName}>{car.name}</h3>
            <div className={styles.sheetHeaderRight}>
              {car.fuel_level != null && (
                <span className={styles.fuelBadge}>
                  {car.body_type === "ELECTRIC" ? (
                    <MdBatteryChargingFull size={16} aria-hidden />
                  ) : (
                    <MdLocalGasStation size={16} aria-hidden />
                  )}
                  {Math.round(car.fuel_level)}%
                </span>
              )}
              <span className={styles.plateBadge}>{car.plate_number}</span>
            </div>
          </div>
        </div>
        <div className={styles.tariffSelector}>
          {(["minute", "hour", "day"] as TariffType[]).map((t) => (
            <button
              key={t}
              type="button"
              className={`${styles.tariffTab} ${tariff === t ? styles.tariffTabActive : ""}`}
              onClick={() => handleTariffClick(t)}
            >
              <span className={styles.tariffTabLabel}>{TARIFF_LABELS[t]}</span>
              <span className={styles.tariffTabPrice}>{formatPrice(tariffPrice[t])}</span>
            </button>
          ))}
        </div>
        <ClientMapCalcTrip car={car} activeTariff={tariff} onTotalChange={handleTotalChange} forceOpen={expanded} />

        <div className={styles.actionLinks}>
          <a
            className={styles.actionLink}
            href={`https://2gis.kz/almaty/geo/${car.longitude},${car.latitude}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MdLocationOn size={22} className={styles.actionLinkIcon} aria-hidden />
            <span className={styles.actionLinkText}>Точка авто</span>
            <MdChevronRight size={22} className={styles.actionLinkArrow} aria-hidden />
          </a>
          <div className={styles.actionLinkDivider} />
          <button type="button" className={styles.actionLink}>
            <MdLocalShipping size={22} className={styles.actionLinkIcon} aria-hidden />
            <span className={styles.actionLinkText}>Заказать доставку машины</span>
            <MdChevronRight size={22} className={styles.actionLinkArrow} aria-hidden />
          </button>
        </div>

        <div className={styles.sheetDetails}>
          {car.drive_type != null && DRIVE_TYPE_LABELS[car.drive_type] && (
            <div className={styles.detailCard}>
              <img src="/client-map/mingcute_four-wheel-drive-fill.svg" alt="" className={styles.detailCardIcon} aria-hidden />
              <span className={styles.detailCardTitle}>Привод</span>
              <span className={styles.detailCardValue}>{DRIVE_TYPE_LABELS[car.drive_type]}</span>
            </div>
          )}
          {(car.engine_volume != null || car.body_type === "ELECTRIC") && (
            <div className={styles.detailCard}>
              <img src="/client-map/mdi_motor.svg" alt="" className={styles.detailCardIcon} aria-hidden />
              <span className={styles.detailCardTitle}>Двигатель</span>
              <span className={styles.detailCardValue}>
                {car.body_type === "ELECTRIC"
                  ? "Электро"
                  : `Бензин, ${car.engine_volume} л`}
              </span>
            </div>
          )}
          {car.body_type && (
            <div className={styles.detailCard}>
              <img src="/client-map/maki_car.svg" alt="" className={styles.detailCardIcon} aria-hidden />
              <span className={styles.detailCardTitle}>Кузов</span>
              <span className={styles.detailCardValue}>
                {BODY_TYPE_LABELS[String(car.body_type)] ?? String(car.body_type)}
              </span>
            </div>
          )}
          {car.year != null && car.year > 0 && (
            <div className={styles.detailCard}>
              <img src="/client-map/gravity-ui_calendar.svg" alt="" className={styles.detailCardIcon} aria-hidden />
              <span className={styles.detailCardTitle}>Год выпуска</span>
              <span className={styles.detailCardValue}>{car.year}</span>
            </div>
          )}
          {car.auto_class != null && (
            <div className={styles.detailCard}>
              <img src="/client-map/iconoir_star-solid.svg" alt="" className={styles.detailCardIcon} aria-hidden />
              <span className={styles.detailCardTitle}>Класс</span>
              <span className={styles.detailCardValue}>{car.auto_class}</span>
            </div>
          )}
        </div>

        {(tariff === "hour" || tariff === "day") && (
          <div className={styles.tariffIncludedBlock}>
            <div className={styles.tariffIncludedHeader}>
              <h4 className={styles.tariffIncludedTitle}>Что включено в тариф</h4>
            </div>
            <div className={styles.tariffIncludedList}>
              <div className={styles.tariffIncludedRow}>
                <MdAccessTime size={22} className={styles.tariffIncludedRowIcon} aria-hidden />
                <span>
                  Минимальное время аренды: {tariff === "hour" ? "1 час" : "1 день"}
                </span>
              </div>
              <div className={styles.tariffIncludedRow}>
                <MdLocalGasStation size={22} className={styles.tariffIncludedRowIcon} aria-hidden />
                <span>
                  Бензин не включен в стоимость. Приложение автоматически списывает сумму с
                  баланса за потраченное топливо во время поездки
                </span>
              </div>
            </div>
          </div>
        )}

        <div className={styles.infoSections}>
          <div className={styles.infoBlock}>
            <h5 className={styles.infoBlockTitle}>Требования для аренды</h5>
            <div className={styles.infoList}>
              <div className={styles.infoRow}>
                <MdBadge size={22} className={styles.infoRowIcon} aria-hidden />
                <span>Действующий паспорт и водительское удостоверение</span>
              </div>
              <div className={styles.infoRowDivider} />
              <div className={styles.infoRow}>
                <MdAccountBalanceWallet size={22} className={styles.infoRowIcon} aria-hidden />
                <span>Депозит зависит от класса автомобиля</span>
              </div>
            </div>
          </div>

          <div className={styles.infoBlock}>
            <h5 className={styles.infoBlockTitle}>Страховка</h5>
            <div className={styles.insuranceTags}>
              <span className={styles.insuranceTag}>
                <MdVerified size={18} aria-hidden />
                ОГПО включены
              </span>
              <span className={styles.insuranceTag}>
                <MdVerified size={18} aria-hidden />
                Помощь на дороге
              </span>
            </div>
          </div>

          <div className={styles.infoBlock}>
            <h5 className={styles.infoBlockTitle}>Дополнительные услуги</h5>
            <div className={styles.infoList}>
              <a href="tel:+77027227583" className={styles.infoRow}>
                <MdPhone size={22} className={styles.infoRowIcon} aria-hidden />
                <span>Техническое поддержка - 24/7</span>
                <MdChevronRight size={22} className={styles.actionLinkArrow} aria-hidden />
              </a>
              <div className={styles.infoRowDivider} />
              <div className={styles.infoRow}>
                <MdLocalGasStation size={22} className={styles.infoRowIcon} aria-hidden />
                <span>Заправка за наш счет при случаи, если ваш тариф поминутный</span>
              </div>
              <div className={styles.infoRowDivider} />
              <div className={styles.infoRow}>
                <MdLocalParking size={22} className={styles.infoRowIcon} aria-hidden />
                <span>Парковка в специальных местах</span>
              </div>
              <div className={styles.infoRowDivider} />
              <button
                type="button"
                className={styles.infoRow}
                onClick={() => setUserAgreementOpen(true)}
                aria-label="Пользовательское соглашение"
              >
                <MdInfoOutline size={22} className={styles.infoRowIcon} aria-hidden />
                <span>Пользовательское соглашение</span>
                <MdChevronRight size={22} className={styles.actionLinkArrow} aria-hidden />
              </button>
            </div>
          </div>
        </div>

        {userAgreementOpen && (
          <ClientMapOpenUserAgreement onClose={() => setUserAgreementOpen(false)} />
        )}

        <div className={styles.sheetButtonWrap}>
          <button className={styles.sheetButton}>
            Забронировать · {formatPrice(totalPrice)}
          </button>
        </div>
      </div>
    </div>
  );
}
