"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Car, Camera, Clock } from "lucide-react";
import type {
  MechanicInspectionListItem,
  MechanicInspectionStatus,
} from "@/entities/mechanic/inspection/list";
import {
  formatDurationHuman,
  formatTripDate,
  formatTripTimeRange,
} from "@/features/client/my-cars/trip-detail/format-trip";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "@/page-layers/mechanic/inspections/list/ui/mechanic-inspections-list-page.module.scss";

interface MechanicInspectionCardProps {
  inspection: MechanicInspectionListItem;
  href?: string;
}

function statusClassName(status: MechanicInspectionStatus): string {
  switch (status) {
    case "COMPLETED":
      return styles.inspectionStatusCompleted;
    case "IN_PROGRESS":
      return styles.inspectionStatusInProgress;
    case "PENDING":
      return styles.inspectionStatusPending;
    case "CANCELLED":
      return styles.inspectionStatusCancelled;
    default:
      return "";
  }
}

export function MechanicInspectionCard({
  inspection,
  href,
}: MechanicInspectionCardProps) {
  const t = useTranslations("mechanicInspections");

  const photoUrl = useMemo(
    () =>
      inspection.car.cover_photo
        ? getImageUrl(inspection.car.cover_photo)
        : null,
    [inspection.car.cover_photo],
  );

  const startForDisplay = inspection.started_at;
  const totalPhotos =
    inspection.photos_before_count + inspection.photos_after_count;

  const content = (
    <>
      <div className={styles.inspectionPhotoWrap}>
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={inspection.car.name}
            className={styles.inspectionPhoto}
          />
        ) : (
          <Car size={28} strokeWidth={1.6} aria-hidden />
        )}
      </div>

      <div className={styles.inspectionBody}>
        <div className={styles.inspectionHeadRow}>
          <h3 className={styles.inspectionCarName}>
            {inspection.car.name || t("card.unknownCar")}
          </h3>
          <span
            className={`${styles.inspectionStatus} ${statusClassName(inspection.status)}`}
          >
            {t(`card.status.${inspection.status}`)}
          </span>
        </div>

        {inspection.car.plate_number && (
          <span className={styles.inspectionPlate}>
            {inspection.car.plate_number}
          </span>
        )}

        <p className={styles.inspectionDate}>
          {formatTripDate(startForDisplay)}
        </p>
        <p className={styles.inspectionTime}>
          {formatTripTimeRange(startForDisplay, inspection.finished_at)}
        </p>

        <div className={styles.inspectionMetaRow}>
          {inspection.duration_minutes > 0 ? (
            <span
              className={`${styles.inspectionMetaChip} ${styles.inspectionMetaChipAccent}`}
            >
              <Clock size={11} strokeWidth={2} aria-hidden />
              {formatDurationHuman(inspection.duration_minutes)}
            </span>
          ) : null}
          {totalPhotos > 0 ? (
            <span className={styles.inspectionMetaChip}>
              <Camera size={11} strokeWidth={2} aria-hidden />
              {t("card.photos", { count: totalPhotos })}
            </span>
          ) : null}
        </div>

        {inspection.comment ? (
          <div className={styles.inspectionCommentRow}>
            {inspection.comment}
          </div>
        ) : null}
      </div>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={styles.inspectionCard} prefetch={false}>
        {content}
      </Link>
    );
  }

  return <div className={styles.inspectionCard}>{content}</div>;
}
