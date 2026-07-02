"use client";

import { useTranslations } from "next-intl";
import { LocateFixed, Minus, Plus, RefreshCw } from "lucide-react";
import styles from "./zoom-controls.module.scss";

interface Props {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onLocate: () => void;
  onReload: () => void;
}

export function ZoomControls({
  onZoomIn,
  onZoomOut,
  onLocate,
  onReload,
}: Props) {
  const t = useTranslations("mechanicVehiclesMap");

  return (
    <div className={styles.controls} role="group">
      <button
        type="button"
        className={styles.btn}
        onClick={onZoomIn}
        aria-label={t("zoomIn")}
      >
        <Plus size={20} strokeWidth={2} aria-hidden />
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={onZoomOut}
        aria-label={t("zoomOut")}
      >
        <Minus size={20} strokeWidth={2} aria-hidden />
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={onLocate}
        aria-label={t("myLocation")}
        title={t("myLocation")}
      >
        <LocateFixed size={22} strokeWidth={2} aria-hidden />
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={onReload}
        aria-label={t("reload")}
        title={t("reload")}
      >
        <RefreshCw size={20} strokeWidth={2} aria-hidden />
      </button>
    </div>
  );
}
