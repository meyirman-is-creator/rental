"use client";

import { useTranslations } from "next-intl";
import { Car as CarIcon } from "lucide-react";
import type {
  MechanicInspectionDetailCar,
  MechanicInspectionStatus,
} from "@/entities/mechanic/inspection/list";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./detail-hero.module.scss";

interface DetailHeroProps {
  car: MechanicInspectionDetailCar;
  status: MechanicInspectionStatus;
}

function statusClassName(status: MechanicInspectionStatus): string {
  switch (status) {
    case "COMPLETED":
      return styles.statusCompleted;
    case "IN_USE":
      return styles.statusInProgress;
    case "PENDING":
      return styles.statusPending;
    case "CANCELLED":
      return styles.statusCancelled;
    default:
      return "";
  }
}

export function DetailHero({ car, status }: DetailHeroProps) {
  const t = useTranslations("mechanicInspectionDetail");
  const tStatus = useTranslations("mechanicInspections.card.status");

  const photoSrc = car.cover_photo ? getImageUrl(car.cover_photo) : null;
  const hasMeta = Boolean(car.year || car.color || car.body_type);

  return (
    <div className={styles.hero}>
      <div className={styles.heroPhotoWrap}>
        {photoSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoSrc}
            alt={car.name}
            className={styles.heroPhoto}
          />
        ) : (
          <div className={styles.heroPhotoPlaceholder}>
            <CarIcon size={44} strokeWidth={1.4} aria-hidden />
          </div>
        )}
        <div className={styles.heroPhotoOverlay} aria-hidden />
        <span className={styles.heroEyebrow}>{t("eyebrow")}</span>
        <span
          className={`${styles.heroStatus} ${statusClassName(status)}`}
        >
          {tStatus(status)}
        </span>
      </div>
      <div className={styles.heroBody}>
        <div className={styles.heroTitleRow}>
          <h2 className={styles.heroTitle}>
            {car.name || t("unknownCar")}
          </h2>
          {car.plate_number ? (
            <span className={styles.heroPlate}>{car.plate_number}</span>
          ) : null}
        </div>
        {hasMeta ? (
          <div className={styles.heroMetaRow}>
            {car.year ? (
              <span className={styles.heroChip}>{car.year}</span>
            ) : null}
            {car.body_type ? (
              <span className={styles.heroChip}>{car.body_type}</span>
            ) : null}
            {car.color ? (
              <span className={styles.heroChip}>{car.color}</span>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
