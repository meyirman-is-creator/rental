"use client";

import React, { useCallback, useRef } from "react";
import {
  MdClose,
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
} from "react-icons/md";
import { useTranslations } from "next-intl";
import type { Car } from "@/entities/client/vehicle";
import { cn } from "@/shared/lib/utils";
import { ClientVehicleDetail } from "./detail";
import styles from "./detail-sheet.module.scss";

type Props = {
  car: Car;
  expanded: boolean;
  onExpandToggle: () => void;
  onClose: () => void;
  /** Показать баннер «Ваша аренда» на карточке. Флаг ставит page-layer,
   *  сверяя `car.plate_number` с `user.activeRental.carPlateNumber`. */
  isMyRental?: boolean;
  /** У пользователя уже есть активная аренда — CTA «Забронировать» disabled
   *  на любой машине (клиент не может открыть вторую бронь). */
  hasActiveRental?: boolean;
};

export function ClientVehicleDetailSheet({
  car,
  expanded,
  onExpandToggle,
  onClose,
  isMyRental = false,
  hasActiveRental = false,
}: Props) {
  const t = useTranslations("clientMap.sheet");
  const sheetRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);
  const touchStartTime = useRef<number>(0);
  const touchStartScrollTop = useRef<number>(0);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartTime.current = Date.now();
    touchStartScrollTop.current = sheetRef.current?.scrollTop ?? 0;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStartY.current === null) return;
      const deltaY = e.changedTouches[0].clientY - touchStartY.current;
      const elapsed = Date.now() - touchStartTime.current;
      const velocity = Math.abs(deltaY) / elapsed;
      const threshold = 30;
      const wasAtTop = touchStartScrollTop.current <= 5;

      if (deltaY < -threshold && !expanded) {
        onExpandToggle();
      } else if (deltaY > threshold && wasAtTop) {
        if (expanded) {
          onExpandToggle();
        } else if (velocity > 0.4 || deltaY > 100) {
          onClose();
        }
      }
      touchStartY.current = null;
    },
    [expanded, onExpandToggle, onClose]
  );

  const handleSheetClick = useCallback(
    (e: React.MouseEvent) => {
      if (expanded) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("button, label, a, input, select, textarea, [data-no-expand]")) {
        return;
      }
      onExpandToggle();
    },
    [expanded, onExpandToggle]
  );

  return (
    <div
      ref={sheetRef}
      className={cn(styles.bottomSheet, expanded && styles.bottomSheetExpanded)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={handleSheetClick}
    >
      <div className={styles.sheetTop}>
        <div className={styles.dragHandle} />
        <button
          type="button"
          className={styles.expandBtn}
          onClick={onExpandToggle}
          aria-label={expanded ? t("collapse") : t("expand")}
        >
          {expanded ? (
            <MdKeyboardArrowDown size={28} aria-hidden />
          ) : (
            <MdKeyboardArrowUp size={28} aria-hidden />
          )}
        </button>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label={t("close")}
        >
          <MdClose size={24} aria-hidden />
        </button>
      </div>

      <ClientVehicleDetail
        car={car}
        layout="sheet"
        expanded={expanded}
        isMyRental={isMyRental}
        hasActiveRental={hasActiveRental}
      />
    </div>
  );
}
