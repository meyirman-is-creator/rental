"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { MyCarsBottomSheet } from "@/widgets/client/my-cars/list/bottom-sheet";
import type { MyCarsFilters } from "@/entities/client/my-car/list";
import styles from "@/page-layers/client/my-cars/list/ui/client-my-cars-page.module.scss";

type SheetKey = "bodyType" | "autoClass" | null;

export function MyCarsFilterBar({
  available,
  bodyTypes,
  autoClasses,
  onToggleBodyType,
  onToggleAutoClass,
}: {
  available: MyCarsFilters;
  bodyTypes: Set<string>;
  autoClasses: Set<string>;
  onToggleBodyType: (v: string) => void;
  onToggleAutoClass: (v: string) => void;
}) {
  const t = useTranslations("clientMyCars.filters");
  const tBody = useTranslations("common.bodyTypes");
  const [openSheet, setOpenSheet] = useState<SheetKey>(null);

  const close = () => setOpenSheet(null);

  const renderPill = (key: SheetKey, label: string, count: number) => (
    <button
      type="button"
      className={`${styles.filterPill} ${count > 0 ? styles.filterPillActive : ""}`}
      onClick={() => setOpenSheet(key)}
    >
      <span>{label}</span>
      {count > 0 ? (
        <span className={styles.filterBadge}>{count}</span>
      ) : (
        <ChevronDown size={16} strokeWidth={1.8} />
      )}
    </button>
  );

  return (
    <>
      <div className={styles.filterBar}>
        {renderPill("bodyType", t("bodyType"), bodyTypes.size)}
        {renderPill("autoClass", t("autoClass"), autoClasses.size)}
      </div>

      <MyCarsBottomSheet
        open={openSheet === "bodyType"}
        onClose={close}
        title={t("bodyType")}
        subtitle={t("bodyTypeSubtitle")}
      >
        {available.body_types.length === 0 ? (
          <p className={styles.sheetSubtitle}>—</p>
        ) : (
          available.body_types.map((val) => {
            const label = (() => {
              try {
                return tBody(val);
              } catch {
                return val;
              }
            })();
            return (
              <button
                key={val}
                type="button"
                className={`${styles.sheetOption} ${bodyTypes.has(val) ? styles.sheetOptionActive : ""}`}
                onClick={() => onToggleBodyType(val)}
              >
                {label}
              </button>
            );
          })
        )}
      </MyCarsBottomSheet>

      <MyCarsBottomSheet
        open={openSheet === "autoClass"}
        onClose={close}
        title={t("autoClass")}
        subtitle={t("autoClassSubtitle")}
      >
        {available.auto_classes.length === 0 ? (
          <p className={styles.sheetSubtitle}>—</p>
        ) : (
          available.auto_classes.map((val) => (
            <button
              key={val}
              type="button"
              className={`${styles.sheetOption} ${autoClasses.has(val) ? styles.sheetOptionActive : ""}`}
              onClick={() => onToggleAutoClass(val)}
            >
              {val}
            </button>
          ))
        )}
      </MyCarsBottomSheet>
    </>
  );
}
