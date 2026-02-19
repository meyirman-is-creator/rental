"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { CarListSearch, CarListFilters } from "@/features/client/client-list-page";
import styles from "@/page-layers/client-list/ui/client-list-page.module.scss";

export function CarListHeader({
  search,
  onSearchChange,
  bodyTypes,
  onBodyTypesChange,
  freeOnly,
  onFreeOnlyChange,
  bodySheetOpen,
  onBodySheetOpenChange,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  bodyTypes: Set<string>;
  onBodyTypesChange: (setter: (prev: Set<string>) => Set<string>) => void;
  freeOnly: boolean;
  onFreeOnlyChange: (value: boolean) => void;
  bodySheetOpen: boolean;
  onBodySheetOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("clientList");

  return (
    <>
      <div className={styles.header}>
        <h1 className={styles.title}>{t("title")}</h1>
      </div>

      <CarListSearch value={search} onChange={onSearchChange} />

      <CarListFilters
        bodyTypes={bodyTypes}
        onBodyTypesChange={onBodyTypesChange}
        freeOnly={freeOnly}
        onFreeOnlyChange={onFreeOnlyChange}
        bodySheetOpen={bodySheetOpen}
        onBodySheetOpenChange={onBodySheetOpenChange}
      />
    </>
  );
}
