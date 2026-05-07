"use client";

import Link from "next/link";
import Image from "next/image";
import { PiCarProfileDuotone } from "react-icons/pi";
import { useTranslations } from "next-intl";
import { getImageUrl } from "@/shared/utils/imageUtils";
import type { MechanicCar } from "@/entities/mechanic/car";
import styles from "./car-card.module.scss";

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString();
}

export function MechanicCarCard({ car }: { car: MechanicCar }) {
  const t = useTranslations("mechanicCars");
  const photo = getImageUrl(car.photoUrl);
  const title = [car.brand, car.model].filter(Boolean).join(" ") || car.plate || car.id;
  const lastInspectionDate = formatDate(car.lastInspectionAt);

  return (
    <Link href={`/mechanic/cars/${car.id}`} className={styles.card}>
      <span className={styles.thumb}>
        {photo ? (
          <Image
            src={photo}
            alt=""
            width={64}
            height={64}
            className={styles.thumbImg}
            unoptimized
            sizes="64px"
            decoding="async"
          />
        ) : (
          <PiCarProfileDuotone size={32} aria-hidden />
        )}
      </span>
      <div className={styles.body}>
        <span className={styles.title}>{title}</span>
        {car.plate ? <span className={styles.meta}>{car.plate}</span> : null}
        {lastInspectionDate ? (
          <span className={styles.meta}>
            {t("card.lastInspection", { date: lastInspectionDate })}
          </span>
        ) : null}
        {car.needsInspection ? (
          <span className={styles.badge}>{t("card.needsInspection")}</span>
        ) : null}
      </div>
    </Link>
  );
}
