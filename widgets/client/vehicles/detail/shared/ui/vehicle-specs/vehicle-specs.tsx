"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { Car } from "@/entities/client/vehicle";
import styles from "./vehicle-specs.module.scss";

type Props = { car: Car };

export function VehicleSpecs({ car }: Props) {
  const t = useTranslations("clientMap.carDetails");
  const tBody = useTranslations("common.bodyTypes");
  const tDrive = useTranslations("common.driveTypes");

  return (
    <div className={styles.specs}>
      {car.drive_type != null && (
        <div className={styles.card}>
          <img
            src="/client-map/mingcute_four-wheel-drive-fill.svg"
            alt=""
            className={styles.icon}
            aria-hidden
          />
          <span className={styles.title}>{t("driveType")}</span>
          <span className={styles.value}>{tDrive(String(car.drive_type))}</span>
        </div>
      )}
      {(car.engine_volume != null || car.body_type === "ELECTRIC") && (
        <div className={styles.card}>
          <img src="/client-map/mdi_motor.svg" alt="" className={styles.icon} aria-hidden />
          <span className={styles.title}>{t("engine")}</span>
          <span className={styles.value}>
            {car.body_type === "ELECTRIC"
              ? t("electric")
              : t("gasoline", { volume: car.engine_volume ?? 0 })}
          </span>
        </div>
      )}
      {car.body_type && (
        <div className={styles.card}>
          <img src="/client-map/maki_car.svg" alt="" className={styles.icon} aria-hidden />
          <span className={styles.title}>{t("body")}</span>
          <span className={styles.value}>{tBody(String(car.body_type))}</span>
        </div>
      )}
      {car.year != null && car.year > 0 && (
        <div className={styles.card}>
          <img
            src="/client-map/gravity-ui_calendar.svg"
            alt=""
            className={styles.icon}
            aria-hidden
          />
          <span className={styles.title}>{t("year")}</span>
          <span className={styles.value}>{car.year}</span>
        </div>
      )}
      {car.auto_class != null && (
        <div className={styles.card}>
          <img
            src="/client-map/iconoir_star-solid.svg"
            alt=""
            className={styles.icon}
            aria-hidden
          />
          <span className={styles.title}>{t("class")}</span>
          <span className={styles.value}>{car.auto_class}</span>
        </div>
      )}
    </div>
  );
}
