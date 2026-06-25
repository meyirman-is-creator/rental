"use client";

import { AlertTriangle, Check, Minus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RentTelemetry } from "@/entities/client/rent/drive";
import styles from "./vehicle-state-card.module.scss";

interface Props {
  telemetry: RentTelemetry | null;
}

// 7 проверок состояния машины. Источник правды — `telemetry`. null →
// «нет данных» (серый прочерк). Если все ok=true — карточка отображает
// общий статус «всё в порядке».
const CHECKS = [
  { key: "engine", read: (t: RentTelemetry) => t.is_engine_on === false },
  { key: "ignition", read: (t: RentTelemetry) => t.is_ignition_on === false },
  { key: "hood", read: (t: RentTelemetry) => t.is_hood_open === false },
  { key: "trunk", read: (t: RentTelemetry) => t.is_trunk_open === false },
  {
    key: "doors",
    read: (t: RentTelemetry) =>
      t.front_left_door_open === false &&
      t.front_right_door_open === false &&
      t.rear_left_door_open === false &&
      t.rear_right_door_open === false,
  },
  { key: "handbrake", read: (t: RentTelemetry) => t.is_handbrake_on === true },
  { key: "lights", read: (t: RentTelemetry) => t.are_lights_on === false },
] as const;

export function VehicleStateCard({ telemetry }: Props) {
  const t = useTranslations("clientRentDrive");

  if (!telemetry || !telemetry.available) {
    return (
      <section className={styles.card}>
        <h2 className={styles.title}>{t("vehicleState.title")}</h2>
        <p className={styles.unavailable}>{t("vehicleState.unavailable")}</p>
      </section>
    );
  }

  return (
    <section className={styles.card}>
      <h2 className={styles.title}>{t("vehicleState.title")}</h2>
      <ul className={styles.list}>
        {CHECKS.map(({ key, read }) => {
          const ok = read(telemetry);
          return (
            <li key={key} className={styles.item}>
              {ok === true ? (
                <Check size={18} className={styles.iconOk} aria-hidden />
              ) : ok === false ? (
                <AlertTriangle
                  size={18}
                  className={styles.iconWarn}
                  aria-hidden
                />
              ) : (
                <Minus size={18} className={styles.iconNone} aria-hidden />
              )}
              <span>{t(`vehicleState.checks.${key}`)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
