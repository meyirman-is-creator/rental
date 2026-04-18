"use client";

import React from "react";
import { CarListSearch } from "@/features/client/vehicles/search";
import { CarListFilters } from "@/features/client/vehicles/filter";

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
  return (
    <>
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
