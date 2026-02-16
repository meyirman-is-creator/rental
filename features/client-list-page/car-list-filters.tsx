"use client";

import React from "react";
import { MdKeyboardArrowDown } from "react-icons/md";
import { CarBodyType } from "@/shared/types/car";
import { CarListBottomSheet } from "../../widgets/car-list";
import styles from "@/page-layers/client-list/ui/client-list-page.module.scss";

const BODY_TYPE_LABELS: Record<string, string> = {
  [CarBodyType.SEDAN]: "Седан",
  [CarBodyType.SUV]: "Внедорожник",
  [CarBodyType.CROSSOVER]: "Кроссовер",
  [CarBodyType.COUPE]: "Купе",
  [CarBodyType.HATCHBACK]: "Хэтчбек",
  [CarBodyType.CONVERTIBLE]: "Кабриолет",
  [CarBodyType.WAGON]: "Универсал",
  [CarBodyType.MINIBUS]: "Минивэн",
  [CarBodyType.ELECTRIC]: "Электро",
};

export function CarListFilters({
  bodyTypes,
  onBodyTypesChange,
  freeOnly,
  onFreeOnlyChange,
  bodySheetOpen,
  onBodySheetOpenChange,
}: {
  bodyTypes: Set<string>;
  onBodyTypesChange: (setter: (prev: Set<string>) => Set<string>) => void;
  freeOnly: boolean;
  onFreeOnlyChange: (value: boolean) => void;
  bodySheetOpen: boolean;
  onBodySheetOpenChange: (open: boolean) => void;
}) {
  const toggleBodyType = (val: string) => {
    onBodyTypesChange((prev) => {
      const next = new Set(prev);
      if (next.has(val)) next.delete(val);
      else next.add(val);
      return next;
    });
  };

  return (
    <>
      <div className={styles.filterBar}>
        <button
          type="button"
          className={`${styles.filterPill} ${bodyTypes.size > 0 ? styles.filterPillActive : ""}`}
          onClick={() => onBodySheetOpenChange(true)}
        >
          <span>Тип кузова</span>
          {bodyTypes.size > 0 ? (
            <span className={styles.filterBadge}>{bodyTypes.size}</span>
          ) : (
            <MdKeyboardArrowDown size={18} />
          )}
        </button>

        <button
          type="button"
          className={`${styles.filterPill} ${freeOnly ? styles.filterPillActive : ""}`}
          onClick={() => onFreeOnlyChange(!freeOnly)}
        >
          <span>Только свободные</span>
        </button>
      </div>

      <CarListBottomSheet
        open={bodySheetOpen}
        onClose={() => onBodySheetOpenChange(false)}
        title="Тип кузова"
        subtitle="Выберите несколько из типов"
      >
        {Object.values(CarBodyType).map((val) => (
          <button
            key={val}
            type="button"
            className={`${styles.sheetOption} ${bodyTypes.has(val) ? styles.sheetOptionActive : ""}`}
            onClick={() => toggleBodyType(val)}
          >
            {BODY_TYPE_LABELS[val] ?? val}
          </button>
        ))}
      </CarListBottomSheet>
    </>
  );
}
