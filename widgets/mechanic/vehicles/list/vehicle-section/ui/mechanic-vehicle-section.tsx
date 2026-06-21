"use client";

import type { ReactNode } from "react";
import type { FleetVehicle } from "@/entities/mechanic/vehicle";
import { MechanicVehicleCard } from "../../vehicle-card";
import styles from "./mechanic-vehicle-section.module.scss";

export type SectionTone = "inspection" | "rental" | "delivery" | "free" | "occupied";

interface Props {
  title: string;
  tone: SectionTone;
  vehicles: FleetVehicle[];
  onSelect: (vehicle: FleetVehicle) => void;
  onDrawRoute: (vehicle: FleetVehicle) => void;
  onAcceptInspection?: (vehicle: FleetVehicle) => void;
  acceptPendingId?: string | null;
  /** Залочить кнопку приёма осмотра (у механика уже есть активный осмотр). */
  acceptDisabled?: boolean;
  renderCard?: (vehicle: FleetVehicle) => ReactNode;
}

export function MechanicVehicleSection({
  title,
  tone,
  vehicles,
  onSelect,
  onDrawRoute,
  onAcceptInspection,
  acceptPendingId,
  acceptDisabled,
  renderCard,
}: Props) {
  if (vehicles.length === 0) return null;

  return (
    <section className={styles.section}>
      <header className={`${styles.header} ${styles[`header_${tone}`]}`}>
        <span className={styles.dot} aria-hidden />
        <h2 className={styles.title}>{title}</h2>
        <span className={styles.count}>{vehicles.length}</span>
      </header>
      <div className={styles.list}>
        {vehicles.map((v) =>
          renderCard ? (
            renderCard(v)
          ) : (
            <MechanicVehicleCard
              key={v.id}
              vehicle={v}
              onOpenOnMap={onSelect}
              onDrawRoute={onDrawRoute}
              onAcceptInspection={onAcceptInspection}
              acceptPending={acceptPendingId === v.id}
              acceptDisabled={acceptDisabled}
            />
          ),
        )}
      </div>
    </section>
  );
}
