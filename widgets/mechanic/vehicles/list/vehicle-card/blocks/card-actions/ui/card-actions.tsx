"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MapPin, Route as RouteIcon, Wrench } from "lucide-react";
import { ConfirmDialog } from "@/widgets/mechanic/vehicles/shared";
import styles from "./card-actions.module.scss";

interface Props {
  onOpenOnMap: () => void;
  onDrawRoute: () => void;
  onAcceptInspection?: () => void;
  acceptPending?: boolean;
  /** true — у механика уже есть активный осмотр; кнопка показывается,
   *  но disabled и в сером стиле. */
  acceptDisabled?: boolean;
}

export function CardActions({
  onOpenOnMap,
  onDrawRoute,
  onAcceptInspection,
  acceptPending,
  acceptDisabled,
}: Props) {
  const t = useTranslations("mechanicVehiclesList.card");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const stop = (e: React.MouseEvent | React.KeyboardEvent) => e.stopPropagation();

  const onAcceptClick = (e: React.MouseEvent) => {
    stop(e);
    if (acceptDisabled || acceptPending || !onAcceptInspection) return;
    setConfirmOpen(true);
  };

  const onConfirm = () => {
    setConfirmOpen(false);
    onAcceptInspection?.();
  };

  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={styles.openOnMap}
        onClick={(e) => {
          stop(e);
          onOpenOnMap();
        }}
      >
        <MapPin size={14} strokeWidth={2.4} aria-hidden />
        {t("openOnMap")}
      </button>
      <button
        type="button"
        className={styles.drawRoute}
        onClick={(e) => {
          stop(e);
          onDrawRoute();
        }}
      >
        <RouteIcon size={14} strokeWidth={2.4} aria-hidden />
        {t("drawRoute")}
      </button>
      {onAcceptInspection ? (
        <button
          type="button"
          className={`${styles.acceptInspection} ${acceptDisabled ? styles.acceptInspectionDisabled : ""}`}
          onClick={onAcceptClick}
          disabled={acceptPending || acceptDisabled}
        >
          {acceptPending ? (
            <span className={styles.spinner} aria-hidden />
          ) : (
            <Wrench size={14} strokeWidth={2.4} aria-hidden />
          )}
          {acceptPending ? t("accepting") : t("acceptInspection")}
        </button>
      ) : null}

      <div onClick={stop} role="presentation">
        <ConfirmDialog
          open={confirmOpen}
          title={t("acceptConfirm.title")}
          description={t("acceptConfirm.description")}
          confirmLabel={t("acceptConfirm.yes")}
          cancelLabel={t("acceptConfirm.no")}
          onConfirm={onConfirm}
          onCancel={() => setConfirmOpen(false)}
        />
      </div>
    </div>
  );
}
