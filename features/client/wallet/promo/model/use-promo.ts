"use client";

import { useCallback, useState } from "react";

export type PromoApplyKind = "bonus" | "discount";

export interface PromoApplyResult {
  type: PromoApplyKind;
  amount: number;
  labelKey?: string;
  fallbackLabel?: string;
}

export type PromoState =
  | { status: "idle" }
  | { status: "applying" }
  | { status: "success"; result: PromoApplyResult }
  | { status: "error"; messageKey: string };

const MOCK_PROMO_DB: Record<
  string,
  { type: PromoApplyKind; amount: number; labelKey: string }
> = {
  AZV500: { type: "bonus", amount: 500, labelKey: "results.bonus500" },
  WELCOME: { type: "bonus", amount: 2000, labelKey: "results.welcome2000" },
  FRIDAY20: { type: "discount", amount: 20, labelKey: "results.discount20" },
};

export interface UsePromoState {
  code: string;
  state: PromoState;
  setCode: (next: string) => void;
  apply: () => void;
  reset: () => void;
}

interface UsePromoOptions {
  onApplied?: (result: PromoApplyResult) => void;
}

export function usePromo({ onApplied }: UsePromoOptions = {}): UsePromoState {
  const [code, setCodeRaw] = useState("");
  const [state, setState] = useState<PromoState>({ status: "idle" });

  const setCode = useCallback((next: string) => {
    setCodeRaw(next.toUpperCase());
    setState({ status: "idle" });
  }, []);

  const reset = useCallback(() => {
    setCodeRaw("");
    setState({ status: "idle" });
  }, []);

  const apply = useCallback(() => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    setState({ status: "applying" });
    // Заглушка локальной БД промокодов; заменить на authPostJson при готовности backend.
    const hit = MOCK_PROMO_DB[trimmed];
    if (hit) {
      const result: PromoApplyResult = {
        type: hit.type,
        amount: hit.amount,
        labelKey: hit.labelKey,
      };
      setState({ status: "success", result });
      onApplied?.(result);
    } else {
      setState({ status: "error", messageKey: "errors.notFound" });
    }
  }, [code, onApplied]);

  return { code, state, setCode, apply, reset };
}
