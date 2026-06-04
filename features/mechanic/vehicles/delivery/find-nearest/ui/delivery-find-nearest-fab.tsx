"use client";

import { useTranslations } from "next-intl";
import { Navigation } from "lucide-react";
import styles from "./delivery-find-nearest-fab.module.scss";

interface Props {
  onClick: () => void;
  disabled?: boolean;
}

export function DeliveryFindNearestFab({ onClick, disabled }: Props) {
  const t = useTranslations("mechanicVehiclesMap.findNearest");
  const label = t("cta");

  return (
    <button
      type="button"
      className={styles.fab}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
    >
      <Navigation size={18} strokeWidth={2.4} aria-hidden />
    </button>
  );
}
