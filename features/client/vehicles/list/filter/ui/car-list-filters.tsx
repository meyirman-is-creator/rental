"use client";

import React from "react";
import { MdKeyboardArrowDown } from "react-icons/md";
import { useTranslations } from "next-intl";
import { CarBodyType } from "@/entities/client/vehicle";
import { CarListBottomSheet } from "@/widgets/client/vehicles/list/bottom-sheet";
import styles from "@/page-layers/client/vehicles/list/ui/client-list-page.module.scss";

export function CarListFilters({
  bodyTypes,
  onBodyTypesChange,
  freeOnly,
  onFreeOnlyChange,
  withoutChauffeur,
  onWithoutChauffeurChange,
  bodySheetOpen,
  onBodySheetOpenChange,
}: {
  bodyTypes: Set<string>;
  onBodyTypesChange: (setter: (prev: Set<string>) => Set<string>) => void;
  freeOnly: boolean;
  onFreeOnlyChange: (value: boolean) => void;
  withoutChauffeur: boolean;
  onWithoutChauffeurChange: (value: boolean) => void;
  bodySheetOpen: boolean;
  onBodySheetOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("clientList.filters");
  const tBody = useTranslations("common.bodyTypes");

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
          <span>{t("bodyType")}</span>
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
          <span>{t("freeOnly")}</span>
        </button>

        <button
          type="button"
          className={`${styles.filterPill} ${withoutChauffeur ? styles.filterPillActive : ""}`}
          onClick={() => onWithoutChauffeurChange(!withoutChauffeur)}
        >
          <span>{t("withoutChauffeur")}</span>
        </button>
      </div>

      <CarListBottomSheet
        open={bodySheetOpen}
        onClose={() => onBodySheetOpenChange(false)}
        title={t("bodyType")}
        subtitle={t("bodyTypeSubtitle")}
      >
        {Object.values(CarBodyType).map((val) => (
          <button
            key={val}
            type="button"
            className={`${styles.sheetOption} ${bodyTypes.has(val) ? styles.sheetOptionActive : ""}`}
            onClick={() => toggleBodyType(val)}
          >
            {tBody(val)}
          </button>
        ))}
      </CarListBottomSheet>
    </>
  );
}
