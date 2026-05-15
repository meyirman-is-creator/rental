"use client";

import { useCallback, useEffect, useState } from "react";
import type { MechanicInspectionMonthOption } from "@/entities/mechanic/inspection/list";

export interface MechanicInspectionsMonthSelection {
  year: number;
  month: number;
}

interface UseMechanicInspectionsMonthSelectorResult {
  selection: MechanicInspectionsMonthSelection | null;
  setSelection: (sel: MechanicInspectionsMonthSelection) => void;
  selectOption: (option: MechanicInspectionMonthOption) => void;
  isSelected: (option: MechanicInspectionMonthOption) => boolean;
}

export function useMechanicInspectionsMonthSelector(
  defaultSelection: MechanicInspectionMonthOption | null,
): UseMechanicInspectionsMonthSelectorResult {
  const [selection, setSelectionState] =
    useState<MechanicInspectionsMonthSelection | null>(null);

  useEffect(() => {
    if (!defaultSelection) return;
    setSelectionState((prev) =>
      prev
        ? prev
        : { year: defaultSelection.year, month: defaultSelection.month },
    );
  }, [defaultSelection]);

  const setSelection = useCallback(
    (sel: MechanicInspectionsMonthSelection) => {
      setSelectionState(sel);
    },
    [],
  );

  const selectOption = useCallback(
    (option: MechanicInspectionMonthOption) => {
      setSelectionState({ year: option.year, month: option.month });
    },
    [],
  );

  const isSelected = useCallback(
    (option: MechanicInspectionMonthOption) =>
      !!selection &&
      option.year === selection.year &&
      option.month === selection.month,
    [selection],
  );

  return { selection, setSelection, selectOption, isSelected };
}
