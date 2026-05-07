"use client";

import { useTranslations } from "next-intl";
import type { DeliveryItem } from "@/entities/mechanic/delivery";
import { MechanicDeliveryCard } from "../../delivery-card/ui/delivery-card";
import styles from "./delivery-list.module.scss";

interface MechanicDeliveryListProps {
  items: DeliveryItem[];
  loading?: boolean;
  error?: string | null;
  pendingId?: string | null;
  onAccept?: (item: DeliveryItem) => void;
  onMarkDelivered?: (item: DeliveryItem) => void;
  onOpenOnMap?: (item: DeliveryItem) => void;
  onRetry?: () => void;
}

export function MechanicDeliveryList({
  items,
  loading,
  error,
  pendingId,
  onAccept,
  onMarkDelivered,
  onOpenOnMap,
  onRetry,
}: MechanicDeliveryListProps) {
  const t = useTranslations("mechanicDelivery");

  if (error) {
    return (
      <div className={styles.error}>
        <span>{error || t("error")}</span>
        {onRetry ? (
          <button
            type="button"
            className={styles.retryBtn}
            onClick={onRetry}
          >
            {t("retry")}
          </button>
        ) : null}
      </div>
    );
  }

  if (!loading && items.length === 0) {
    return <div className={styles.empty}>{t("empty")}</div>;
  }

  return (
    <div className={styles.list}>
      {items.map((item) => (
        <MechanicDeliveryCard
          key={item.id}
          item={item}
          pending={pendingId === item.id}
          onAccept={onAccept}
          onMarkDelivered={onMarkDelivered}
          onOpenOnMap={onOpenOnMap}
        />
      ))}
    </div>
  );
}
