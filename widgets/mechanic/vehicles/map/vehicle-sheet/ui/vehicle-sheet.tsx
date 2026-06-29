"use client";

import { useCallback, useRef, useState } from "react";
import {
  MdBuild,
  MdClose,
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdLocationOn,
} from "react-icons/md";
import { useTranslations } from "next-intl";
import {
  formatFuelLevel,
  vehicleBucket,
  type FleetVehicle,
} from "@/entities/mechanic/vehicle";
import {
  ConfirmDialog,
  PhotoSlider,
  VehicleStatusChip,
} from "@/widgets/mechanic/vehicles/shared";
import { InspectionBlock } from "../../inspection-block";
import { LastRentalBlock } from "../../last-rental-block";
import { RenterBlock } from "../../renter-block";
import { RentalProjectionBlock } from "../../rental-projection-block";
// Имя файла стилей содержит `mechanic-vehicle` префикс — в DevTools
// автогенерированные классы будут вида `mechanic-vehicle-sheet-module-
// scss-module__XXX__bottomSheet`, чтобы сразу видно, что это домен.
import styles from "./mechanic-vehicle-sheet.module.scss";

interface Props {
  vehicle: FleetVehicle;
  onClose: () => void;
  onStartInspection?: () => void;
  canStartInspection?: boolean;
  /** У механика уже идёт активный осмотр — кнопка «Принять на осмотр»
   *  показывается, но залочена в нейтрально-сером стиле. */
  acceptDisabled?: boolean;
  extraAction?: React.ReactNode;
}

export function VehicleSheet({
  vehicle,
  onClose,
  onStartInspection,
  canStartInspection,
  acceptDisabled,
  extraAction,
}: Props) {
  const t = useTranslations("mechanicVehiclesFleet.sheet");
  const bucket = vehicleBucket(vehicle);
  // Машины со статусом «требует осмотра» рендерятся в компактной форме
  // с фиксированной max-height и резервом под sticky-CTA «Принять на
  // осмотр». Expand-жест и drag-handle для них отключены — высота
  // карточки и так подобрана под её контент (LastRentalBlock + meta).
  const isRequiresInspection =
    vehicle.statusLabelKey === "requires_inspection";
  const [expanded, setExpanded] = useState(
    !isRequiresInspection && bucket === "rental",
  );
  const [confirmOpen, setConfirmOpen] = useState(false);

  const onAcceptClick = () => {
    if (acceptDisabled || !onStartInspection) return;
    setConfirmOpen(true);
  };
  const onAcceptConfirm = () => {
    setConfirmOpen(false);
    onStartInspection?.();
  };
  const onExpandToggle = useCallback(() => {
    setExpanded((prev) => !prev);
  }, []);
  const sheetRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);
  const touchStartTime = useRef<number>(0);
  const touchStartScrollTop = useRef<number>(0);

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

      if (isRequiresInspection) {
        if (
          deltaY > threshold &&
          wasAtTop &&
          (velocity > 0.4 || deltaY > 100)
        ) {
          onClose();
        }
        touchStartY.current = null;
        return;
      }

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
    [expanded, onExpandToggle, onClose, isRequiresInspection],
  );

  const fuelText = formatFuelLevel(vehicle.fuelLevel);

  return (
    <div
      ref={sheetRef}
      className={`${styles.bottomSheet} ${expanded ? styles.expanded : ""}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className={styles.top}>
        {isRequiresInspection ? null : (
          <div className={styles.dragHandle} aria-hidden />
        )}
      </div>
      <button
        type="button"
        className={styles.closeBtn}
        onClick={onClose}
        aria-label={t("close")}
      >
        <MdClose size={20} aria-hidden />
      </button>

      <div className={styles.body}>
        <PhotoSlider photos={vehicle.photos} alt={vehicle.name} />

        <header className={styles.header}>
          <div className={styles.headerTopRow}>
            <h2 className={styles.name}>{vehicle.name}</h2>
            <span className={styles.plate}>{vehicle.plateNumber}</span>
          </div>
          <VehicleStatusChip vehicle={vehicle} />
        </header>

        <div className={styles.meta}>
          {fuelText ? (
            <span className={styles.metaItem}>
              <span className={styles.metaLabel}>{t("fuel")}:</span>
              <span className={styles.metaValue}>{fuelText}</span>
            </span>
          ) : null}
          {vehicle.openPrice > 0 ? (
            <span className={styles.metaItem}>
              <span className={styles.metaLabel}>{t("openPrice")}:</span>
              <span className={styles.metaValue}>{vehicle.openPrice} ₸</span>
            </span>
          ) : null}
        </div>

        {/* Secondary-actions блок в body: «Нарисовать маршрут» + «2ГИС».
            Раньше они жили в sticky-футере, но primary CTA «Принять на
            осмотр» переехал туда (см. ниже), поэтому маршрут и 2ГИС
            поднимаются в контент — они вторичны и не нуждаются в
            закрепе у нижнего края. */}
        {extraAction ||
        (vehicle.latitude != null && vehicle.longitude != null) ? (
          <div className={styles.inlineActions}>
            {extraAction}
            {vehicle.latitude != null && vehicle.longitude != null ? (
              <a
                className={`${styles.btn} ${styles.btnSecondary}`}
                href={`https://2gis.kz/almaty/geo/${vehicle.longitude},${vehicle.latitude}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MdLocationOn size={18} aria-hidden />
                {t("openIn2gis")}
              </a>
            ) : null}
          </div>
        ) : null}

        {vehicle.inspection ? (
          <InspectionBlock inspection={vehicle.inspection} />
        ) : null}

        {/* «Требует осмотра» / уже идёт осмотр (PENDING/SERVICE) — показываем
           последнего арендатора с фото до/после и его отзывом, чтобы механик
           видел, в каком состоянии машину сдали. */}
        {vehicle.statusLabelKey === "requires_inspection" ||
        vehicle.statusLabelKey === "in_inspection" ? (
          <LastRentalBlock
            renter={vehicle.lastRenter}
            rental={vehicle.lastRental}
          />
        ) : null}

        {vehicle.currentRenterDetails ? (
          <RenterBlock
            renter={vehicle.currentRenterDetails}
            projection={vehicle.rentalProjection}
          />
        ) : vehicle.currentOwnerDetails ? (
          /* Машина у владельца — показываем только «head» блока (avatar,
             имя, кнопка звонка), без проекции аренды. */
          <RenterBlock
            renter={vehicle.currentOwnerDetails}
            projection={null}
            variant="owner"
          />
        ) : vehicle.rentalProjection ? (
          /* Аренда без деталей арендатора (старые/неполные данные) —
             падаем на отдельный блок проекции, чтобы инфо о времени
             всё равно показывалось. */
          <RentalProjectionBlock projection={vehicle.rentalProjection} />
        ) : null}

      </div>

      {/* Sticky-футер: единственная primary-кнопка «Принять на осмотр».
          Маршрут и 2ГИС теперь в body (см. .inlineActions). */}
      {canStartInspection && onStartInspection ? (
        <div className={styles.actionsFooter}>
          <div className={styles.actions}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnPrimary} ${acceptDisabled ? styles.btnDisabled : ""}`}
              onClick={onAcceptClick}
              disabled={acceptDisabled}
            >
              <MdBuild size={18} aria-hidden />
              {t("startInspection")}
            </button>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        title={t("acceptConfirm.title")}
        description={t("acceptConfirm.description")}
        confirmLabel={t("acceptConfirm.yes")}
        cancelLabel={t("acceptConfirm.no")}
        onConfirm={onAcceptConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
