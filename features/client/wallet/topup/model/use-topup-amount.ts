"use client";

import { useCallback, useMemo, useState } from "react";

export const TOPUP_QUICK_AMOUNTS: readonly number[] = [
  2000, 5000, 10000, 25000, 50000, 100000,
];

export interface UseTopupAmountState {
  selected: number;
  custom: string;
  amount: number;
  onSelectPreset: (value: number) => void;
  onCustomChange: (value: string) => void;
  reset: () => void;
}

export function useTopupAmount(initialPreset = 5000): UseTopupAmountState {
  const [selected, setSelected] = useState(initialPreset);
  const [custom, setCustom] = useState("");

  const amount = useMemo(() => {
    if (custom) {
      const parsed = Number(custom.replace(/\D/g, ""));
      return Number.isFinite(parsed) ? parsed : 0;
    }
    return selected;
  }, [custom, selected]);

  const onSelectPreset = useCallback((value: number) => {
    setSelected(value);
    setCustom("");
  }, []);

  const onCustomChange = useCallback((value: string) => {
    setCustom(value.replace(/[^\d]/g, ""));
  }, []);

  const reset = useCallback(() => {
    setSelected(initialPreset);
    setCustom("");
  }, [initialPreset]);

  return { selected, custom, amount, onSelectPreset, onCustomChange, reset };
}
