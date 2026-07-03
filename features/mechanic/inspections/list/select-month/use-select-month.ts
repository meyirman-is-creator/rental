"use client";

import { useCallback, useEffect, useState } from "react";
import type { MechanicInspectionMonthOption } from "@/entities/mechanic/inspection/list";

export interface MonthSelection {
  year: number;
  month: number;
}

interface UseSelectMonthResult {
  /** Текущий выбранный месяц. null до подтягивания defaultSelection. */
  selection: MonthSelection | null;
  /** Установить selection напрямую (year/month). */
  setSelection: (sel: MonthSelection) => void;
  /** Выбрать пришедшую с бэка опцию (обёртка над setSelection). */
  selectOption: (option: MechanicInspectionMonthOption) => void;
  /** Активна ли конкретная опция сейчас (для подсветки чипа). */
  isSelected: (option: MechanicInspectionMonthOption) => boolean;
}

// User-action: выбор месяца в фильтре истории осмотров. Инкапсулирует
// локальный state выбранного year/month + helper'ы для чипов picker'а.
// Инициализируется defaultSelection (первым доступным месяцем с бэка),
// после этого игнорирует внешние изменения default'а — если бэк допришлёт
// новые месяцы, оставляем текущий выбор нетронутым.
export function useSelectMonth(
  defaultSelection: MechanicInspectionMonthOption | null,
): UseSelectMonthResult {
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
