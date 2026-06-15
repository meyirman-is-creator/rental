"use client";

import { useTranslations } from "next-intl";
import styles from "./car-info-header.module.scss";

interface Props {
  name: string;
  plateNumber: string | null;
  /** API-статус осмотра (см. InspectionStatus) — кастуем в чип. */
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  /** 0..100, как в FleetVehicle. null — скрыт. */
  fuelLevel?: number | null;
  /** Цена «открытия двери» из FleetVehicle. 0 — скрыт. */
  openPrice?: number | null;
}

// Дубль секции `.header`+`.plate`+`.meta`+`VehicleStatusChip` из
// `widgets/mechanic/vehicles/map/vehicle-sheet`. Принимает только то,
// что осмыслено вне fleet-снимка: имя, номер, API-статус.
// Топливо/openPrice — опционально, если осмотр относится к машине из
// текущего fleet-снимка.
export function CarInfoHeader({
  name,
  plateNumber,
  status,
  fuelLevel,
  openPrice,
}: Props) {
  const t = useTranslations("mechanicInspectionActive");

  const fuelText =
    typeof fuelLevel === "number" && fuelLevel >= 0
      ? `${Math.round(fuelLevel)}%`
      : null;

  return (
    <header className={styles.header}>
      <div className={styles.topRow}>
        <h2 className={styles.name}>{name || "—"}</h2>
        {plateNumber ? (
          <span className={styles.plate}>{plateNumber}</span>
        ) : null}
      </div>

      <span className={`${styles.chip} ${chipClassFor(status, styles)}`}>
        {t(`status.${status}`)}
      </span>

      {(fuelText || (openPrice ?? 0) > 0) && (
        <div className={styles.meta}>
          {fuelText ? (
            <span className={styles.metaItem}>
              <span className={styles.metaLabel}>{t("fuel")}:</span>
              <span className={styles.metaValue}>{fuelText}</span>
            </span>
          ) : null}
          {(openPrice ?? 0) > 0 ? (
            <span className={styles.metaItem}>
              <span className={styles.metaLabel}>{t("openPrice")}:</span>
              <span className={styles.metaValue}>{openPrice} ₸</span>
            </span>
          ) : null}
        </div>
      )}
    </header>
  );
}

function chipClassFor(
  status: Props["status"],
  s: Record<string, string>,
): string {
  switch (status) {
    case "PENDING":
      return s.chipPending;
    case "IN_PROGRESS":
      return s.chipInProgress;
    case "COMPLETED":
      return s.chipCompleted;
    case "CANCELLED":
      return s.chipCancelled;
    default:
      return "";
  }
}
