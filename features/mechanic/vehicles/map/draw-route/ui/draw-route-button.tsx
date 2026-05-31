"use client";

import { useTranslations } from "next-intl";
import { Route as RouteIcon } from "lucide-react";
import styles from "./draw-route-button.module.scss";

interface Props {
  onClick: () => void;
  disabled?: boolean;
  busy?: boolean;
}

export function DrawRouteButton({ onClick, disabled, busy }: Props) {
  const t = useTranslations("mechanicVehiclesMap.drawRoute");

  return (
    <button
      type="button"
      className={styles.btn}
      onClick={onClick}
      disabled={disabled || busy}
    >
      {busy ? (
        <span className={styles.spinner} aria-hidden />
      ) : (
        <RouteIcon size={16} strokeWidth={2.4} aria-hidden />
      )}
      <span>{t("cta")}</span>
    </button>
  );
}
