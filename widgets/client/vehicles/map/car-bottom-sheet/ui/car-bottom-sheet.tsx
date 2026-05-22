"use client";

import React, { useState, useCallback, useRef } from "react";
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
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Car } from "@/entities/client/vehicle";
import { formatPrice } from "@/shared/lib/utils";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setRental } from "@/entities/client/rental";
import { createMockRental } from "@/entities/client/rental";
import {
  ClientMapCalcTrip,
  type TariffType,
} from "@/features/client/trip/calc-trip";
import { ClientMapOpenUserAgreement } from "@/features/client/contract/open-user-agreement";
import { ClientMapPhotoSlider } from "@/widgets/client/vehicles/map/car-photo-slider";
import styles from "@/page-layers/client/vehicles/map/ui/client-map-page.module.scss";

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
  const t = useTranslations("clientMap");
  const tBody = useTranslations("common.bodyTypes");
  const tDrive = useTranslations("common.driveTypes");
  const dispatch = useAppDispatch();
  const router = useRouter();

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

  const touchStartY = useRef<number | null>(null);
  const touchStartTime = useRef<number>(0);
  const touchStartScrollTop = useRef<number>(0);
  const sheetRef = useRef<HTMLDivElement>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartTime.current = Date.now();
    touchStartScrollTop.current = sheetRef.current?.scrollTop ?? 0;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStartY.current === null) return;
      const deltaY = e.changedTouches[0].clientY - touchStartY.current;
      const elapsed = Date.now() - touchStartTime.current;
      const velocity = Math.abs(deltaY) / elapsed;
      const threshold = 30;
      const wasAtTop = touchStartScrollTop.current <= 5;

      if (deltaY < -threshold && !expanded) {
        onExpandToggle();
      } else if (deltaY > threshold && wasAtTop) {
        if (expanded) {
          onExpandToggle();
        } else if (velocity > 0.4 || deltaY > 100) {
          onClose();
        }
      }
      touchStartY.current = null;
    },
    [expanded, onExpandToggle, onClose]
  );

  return (
    <div
      ref={sheetRef}
      className={`${styles.bottomSheet} ${expanded ? styles.bottomSheetExpanded : ""}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className={styles.bottomSheetTop}>
        <div className={styles.sheetDragHandle} />
        <button
          type="button"
          className={styles.sheetExpandBtn}
          onClick={onExpandToggle}
          aria-label={expanded ? t("sheet.collapse") : t("sheet.expand")}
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
          aria-label={t("sheet.close")}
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
          {(["minute", "hour", "day"] as TariffType[]).map((tf) => (
            <button
              key={tf}
              type="button"
              className={`${styles.tariffTab} ${tariff === tf ? styles.tariffTabActive : ""}`}
              onClick={() => handleTariffClick(tf)}
            >
              <span className={styles.tariffTabLabel}>{t(`tariff.${tf}`)}</span>
              <span className={styles.tariffTabPrice}>{formatPrice(tariffPrice[tf])}</span>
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
            <span className={styles.actionLinkText}>{t("actions.carLocation")}</span>
            <MdChevronRight size={22} className={styles.actionLinkArrow} aria-hidden />
          </a>
          <div className={styles.actionLinkDivider} />
          <button type="button" className={styles.actionLink}>
            <MdLocalShipping size={22} className={styles.actionLinkIcon} aria-hidden />
            <span className={styles.actionLinkText}>{t("actions.orderDelivery")}</span>
            <MdChevronRight size={22} className={styles.actionLinkArrow} aria-hidden />
          </button>
        </div>

        <div className={styles.sheetDetails}>
          {car.drive_type != null && (
            <div className={styles.detailCard}>
              <img src="/client-map/mingcute_four-wheel-drive-fill.svg" alt="" className={styles.detailCardIcon} aria-hidden />
              <span className={styles.detailCardTitle}>{t("carDetails.driveType")}</span>
              <span className={styles.detailCardValue}>{tDrive(String(car.drive_type))}</span>
            </div>
          )}
          {(car.engine_volume != null || car.body_type === "ELECTRIC") && (
            <div className={styles.detailCard}>
              <img src="/client-map/mdi_motor.svg" alt="" className={styles.detailCardIcon} aria-hidden />
              <span className={styles.detailCardTitle}>{t("carDetails.engine")}</span>
              <span className={styles.detailCardValue}>
                {car.body_type === "ELECTRIC"
                  ? t("carDetails.electric")
                  : t("carDetails.gasoline", { volume: car.engine_volume ?? 0 })}
              </span>
            </div>
          )}
          {car.body_type && (
            <div className={styles.detailCard}>
              <img src="/client-map/maki_car.svg" alt="" className={styles.detailCardIcon} aria-hidden />
              <span className={styles.detailCardTitle}>{t("carDetails.body")}</span>
              <span className={styles.detailCardValue}>
                {tBody(String(car.body_type))}
              </span>
            </div>
          )}
          {car.year != null && car.year > 0 && (
            <div className={styles.detailCard}>
              <img src="/client-map/gravity-ui_calendar.svg" alt="" className={styles.detailCardIcon} aria-hidden />
              <span className={styles.detailCardTitle}>{t("carDetails.year")}</span>
              <span className={styles.detailCardValue}>{car.year}</span>
            </div>
          )}
          {car.auto_class != null && (
            <div className={styles.detailCard}>
              <img src="/client-map/iconoir_star-solid.svg" alt="" className={styles.detailCardIcon} aria-hidden />
              <span className={styles.detailCardTitle}>{t("carDetails.class")}</span>
              <span className={styles.detailCardValue}>{car.auto_class}</span>
            </div>
          )}
        </div>

        {(tariff === "hour" || tariff === "day") && (
          <div className={styles.tariffIncludedBlock}>
            <div className={styles.tariffIncludedHeader}>
              <h4 className={styles.tariffIncludedTitle}>{t("tariffIncluded.title")}</h4>
            </div>
            <div className={styles.tariffIncludedList}>
              <div className={styles.tariffIncludedRow}>
                <MdAccessTime size={22} className={styles.tariffIncludedRowIcon} aria-hidden />
                <span>
                  {tariff === "hour" ? t("tariffIncluded.minRentalHour") : t("tariffIncluded.minRentalDay")}
                </span>
              </div>
              <div className={styles.tariffIncludedRow}>
                <MdLocalGasStation size={22} className={styles.tariffIncludedRowIcon} aria-hidden />
                <span>{t("tariffIncluded.fuelNotIncluded")}</span>
              </div>
            </div>
          </div>
        )}

        <div className={styles.infoSections}>
          <div className={styles.infoBlock}>
            <h5 className={styles.infoBlockTitle}>{t("requirements.title")}</h5>
            <div className={styles.infoList}>
              <div className={styles.infoRow}>
                <MdBadge size={22} className={styles.infoRowIcon} aria-hidden />
                <span>{t("requirements.documents")}</span>
              </div>
              <div className={styles.infoRowDivider} />
              <div className={styles.infoRow}>
                <MdAccountBalanceWallet size={22} className={styles.infoRowIcon} aria-hidden />
                <span>{t("requirements.deposit")}</span>
              </div>
            </div>
          </div>

          <div className={styles.infoBlock}>
            <h5 className={styles.infoBlockTitle}>{t("insurance.title")}</h5>
            <div className={styles.insuranceTags}>
              <span className={styles.insuranceTag}>
                <MdVerified size={18} aria-hidden />
                {t("insurance.ogpo")}
              </span>
              <span className={styles.insuranceTag}>
                <MdVerified size={18} aria-hidden />
                {t("insurance.roadHelp")}
              </span>
            </div>
          </div>

          <div className={styles.infoBlock}>
            <h5 className={styles.infoBlockTitle}>{t("additionalServices.title")}</h5>
            <div className={styles.infoList}>
              <a href="tel:+77027227583" className={styles.infoRow}>
                <MdPhone size={22} className={styles.infoRowIcon} aria-hidden />
                <span>{t("additionalServices.techSupport")}</span>
                <MdChevronRight size={22} className={styles.actionLinkArrow} aria-hidden />
              </a>
              <div className={styles.infoRowDivider} />
              <div className={styles.infoRow}>
                <MdLocalGasStation size={22} className={styles.infoRowIcon} aria-hidden />
                <span>{t("additionalServices.fuelInfo")}</span>
              </div>
              <div className={styles.infoRowDivider} />
              <div className={styles.infoRow}>
                <MdLocalParking size={22} className={styles.infoRowIcon} aria-hidden />
                <span>{t("additionalServices.parking")}</span>
              </div>
              <div className={styles.infoRowDivider} />
              <button
                type="button"
                className={styles.infoRow}
                onClick={() => setUserAgreementOpen(true)}
                aria-label={t("additionalServices.userAgreement")}
              >
                <MdInfoOutline size={22} className={styles.infoRowIcon} aria-hidden />
                <span>{t("additionalServices.userAgreement")}</span>
                <MdChevronRight size={22} className={styles.actionLinkArrow} aria-hidden />
              </button>
            </div>
          </div>
        </div>

        {userAgreementOpen && (
          <ClientMapOpenUserAgreement onClose={() => setUserAgreementOpen(false)} />
        )}

        <div className={styles.sheetButtonWrap}>
          <button
            className={styles.sheetButton}
            onClick={() => {
              const rental = createMockRental(car.id, "mock-user-id", "direct", undefined, tariff);
              dispatch(setRental(rental));
              router.push("/client/before-rental/reserved");
            }}
          >
            {t("book", { price: formatPrice(totalPrice) })}
          </button>
        </div>
      </div>
    </div>
  );
}
