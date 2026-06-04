"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Car, Search, Sparkles, Wrench, X } from "lucide-react";
import { FIND_STATUSES, type FindStatus } from "../model/candidate-status";
import styles from "./delivery-find-nearest-picker.module.scss";

const STATUS_ICON: Record<FindStatus, typeof Car> = {
  rental: Car,
  inspection: Wrench,
  free: Sparkles,
};

interface Props {
  busy?: boolean;
  onCancel: () => void;
  onSearch: (status: FindStatus) => void;
}

export function DeliveryFindNearestPicker({ busy, onCancel, onSearch }: Props) {
  const t = useTranslations("mechanicVehiclesDelivery.findNearest.picker");
  const [status, setStatus] = useState<FindStatus>("free");

  return (
    <div className={styles.backdrop} onClick={onCancel}>
      <div
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <h3 className={styles.title}>{t("title")}</h3>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onCancel}
            aria-label={t("cancel")}
          >
            <X size={20} strokeWidth={2} aria-hidden />
          </button>
        </div>

        <div className={styles.options} role="tablist">
          {FIND_STATUSES.map((s) => {
            const Icon = STATUS_ICON[s];
            const active = s === status;
            return (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={active}
                className={`${styles.option} ${active ? styles.optionActive : ""}`}
                onClick={() => setStatus(s)}
              >
                <Icon size={18} strokeWidth={2.2} aria-hidden />
                <span>{t(s)}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className={styles.searchBtn}
          onClick={() => onSearch(status)}
          disabled={busy}
        >
          <Search size={16} strokeWidth={2.4} aria-hidden />
          {t("search")}
        </button>
      </div>
    </div>
  );
}
