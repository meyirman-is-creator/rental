"use client";

import { useCallback, useEffect, useState } from "react";
import type { ClientMonthOption } from "@/entities/client/trip/list";

export interface ClientTripsMonthSelection {
  year: number;
  month: number;
}

interface UseClientTripsMonthSelectorResult {
  selection: ClientTripsMonthSelection | null;
  setSelection: (sel: ClientTripsMonthSelection) => void;
  selectOption: (option: ClientMonthOption) => void;
  isSelected: (option: ClientMonthOption) => boolean;
}

export function useClientTripsMonthSelector(
  defaultSelection: ClientMonthOption | null,
): UseClientTripsMonthSelectorResult {
  const [selection, setSelectionState] =
    useState<ClientTripsMonthSelection | null>(null);

  useEffect(() => {
    if (!defaultSelection) return;
    setSelectionState((prev) =>
      prev
        ? prev
        : { year: defaultSelection.year, month: defaultSelection.month },
    );
  }, [defaultSelection]);

  const setSelection = useCallback((sel: ClientTripsMonthSelection) => {
    setSelectionState(sel);
  }, []);

  const selectOption = useCallback((option: ClientMonthOption) => {
    setSelectionState({ year: option.year, month: option.month });
  }, []);

  const isSelected = useCallback(
    (option: ClientMonthOption) =>
      !!selection &&
      option.year === selection.year &&
      option.month === selection.month,
    [selection],
  );

  return { selection, setSelection, selectOption, isSelected };
}
