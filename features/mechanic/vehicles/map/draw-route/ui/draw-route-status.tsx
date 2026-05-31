"use client";

import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import styles from "./draw-route-status.module.scss";

interface Props {
  message: string;
  variant?: "loading" | "error";
  onCancel: () => void;
}

export function DrawRouteStatus({
  message,
  variant = "loading",
  onCancel,
}: Props) {
  const t = useTranslations("mechanicVehiclesMap.drawRoute");
  return (
    <div
      className={`${styles.panel} ${variant === "error" ? styles.panelError : ""}`}
    >
      {variant === "loading" ? (
        <span className={styles.spinner} aria-hidden />
      ) : null}
      <span className={styles.message}>{message}</span>
      <button
        type="button"
        className={styles.closeBtn}
        onClick={onCancel}
        aria-label={t("result.close")}
      >
        <X size={16} strokeWidth={2.4} aria-hidden />
      </button>
    </div>
  );
}
