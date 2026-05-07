"use client";

import { useTranslations } from "next-intl";
import type { DeliveryItem } from "@/entities/mechanic/delivery";
import styles from "./delivery-card.module.scss";

interface MechanicDeliveryCardProps {
  item: DeliveryItem;
  onAccept?: (item: DeliveryItem) => void;
  onMarkDelivered?: (item: DeliveryItem) => void;
  onOpenOnMap?: (item: DeliveryItem) => void;
  pending?: boolean;
}

export function MechanicDeliveryCard({
  item,
  onAccept,
  onMarkDelivered,
  onOpenOnMap,
  pending,
}: MechanicDeliveryCardProps) {
  const t = useTranslations("mechanicDelivery");

  const carLine =
    [item.carPlate, item.carModel].filter(Boolean).join(" · ") || item.id;

  const statusClass =
    item.status === "DELIVERED"
      ? styles.statusDelivered
      : item.status === "IN_PROGRESS"
        ? styles.statusInProgress
        : "";

  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <span className={styles.car}>{carLine}</span>
        <span className={`${styles.status} ${statusClass}`}>
          {t(`status.${item.status}`)}
        </span>
      </div>

      {item.fromAddress ? (
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t("card.from")}</span>
          <span className={styles.rowValue}>{item.fromAddress}</span>
        </div>
      ) : null}
      {item.toAddress ? (
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t("card.to")}</span>
          <span className={styles.rowValue}>{item.toAddress}</span>
        </div>
      ) : null}

      {item.distanceKm != null || item.etaMinutes != null ? (
        <div className={styles.meta}>
          {item.distanceKm != null ? (
            <span>{t("card.distance", { value: item.distanceKm })}</span>
          ) : null}
          {item.etaMinutes != null ? (
            <span>{t("card.eta", { value: item.etaMinutes })}</span>
          ) : null}
        </div>
      ) : null}

      <div className={styles.actions}>
        {onOpenOnMap ? (
          <button
            type="button"
            className={`${styles.btn} ${styles.btnSecondary}`}
            onClick={() => onOpenOnMap(item)}
            disabled={pending}
          >
            {t("actions.openOnMap")}
          </button>
        ) : null}
        {item.status === "PENDING" && onAccept ? (
          <button
            type="button"
            className={`${styles.btn} ${pending ? styles.btnDisabled : ""}`}
            onClick={() => onAccept(item)}
            disabled={pending}
          >
            {t("actions.accept")}
          </button>
        ) : null}
        {item.status === "IN_PROGRESS" && onMarkDelivered ? (
          <button
            type="button"
            className={`${styles.btn} ${pending ? styles.btnDisabled : ""}`}
            onClick={() => onMarkDelivered(item)}
            disabled={pending}
          >
            {t("actions.markDelivered")}
          </button>
        ) : null}
      </div>
    </article>
  );
}
