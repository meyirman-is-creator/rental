"use client";

import { useCallback, useEffect, useState } from "react";
import type { MonthOption } from "@/entities/client/my-car/detail";

export interface MonthSelection {
  year: number;
  month: number;
}

interface UseMonthSelectorResult {
  selection: MonthSelection | null;
  setSelection: (sel: MonthSelection) => void;
  selectOption: (option: MonthOption) => void;
  isSelected: (option: MonthOption) => boolean;
}

export function useMonthSelector(
  defaultSelection: MonthOption | null,
): UseMonthSelectorResult {
  const [selection, setSelectionState] = useState<MonthSelection | null>(null);

  useEffect(() => {
    if (!defaultSelection) return;
    setSelectionState((prev) =>
      prev
        ? prev
        : { year: defaultSelection.year, month: defaultSelection.month },
    );
  }, [defaultSelection]);

  const setSelection = useCallback((sel: MonthSelection) => {
    setSelectionState(sel);
  }, []);

  const selectOption = useCallback((option: MonthOption) => {
    setSelectionState({ year: option.year, month: option.month });
  }, []);

  const isSelected = useCallback(
    (option: MonthOption) =>
      !!selection &&
      option.year === selection.year &&
      option.month === selection.month,
    [selection],
  );

  return { selection, setSelection, selectOption, isSelected };
}
