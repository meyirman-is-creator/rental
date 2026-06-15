"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  InspectionState,
  NextStep,
} from "@/entities/mechanic/inspection/flow";
import { BEFORE_STEPS } from "./step-meta";

// UI-позиция степпера. Это НЕ источник истины: серверный next_step
// рулит, какой шаг релевантен; локальная позиция — только наложение
// поверх него для кнопки «Назад» на закрытые before-шаги.
//
// Правила:
//  - При входе/смене next_step фиксируем UI-позицию = next_step.
//  - «Назад» разрешено только пока status === 'PENDING' и только на
//    шаги из BEFORE_STEPS, которые идут до текущего серверного next.
//  - Любой submit на шаге снимает локальное наложение (после refetch).
export function useStepperPosition(state: InspectionState | null) {
  const serverNext = state?.next_step ?? null;
  const [override, setOverride] = useState<NextStep | null>(null);

  // Если серверный шаг сменился (после команды + refetch) — сбрасываем
  // локальное наложение.
  useEffect(() => {
    setOverride(null);
  }, [serverNext]);

  const current: NextStep | null = override ?? serverNext;

  const canGoBack = useCallback(
    (target: NextStep): boolean => {
      if (!state || state.status !== "PENDING" || !serverNext) return false;
      if (!BEFORE_STEPS.includes(target)) return false;
      const targetIdx = BEFORE_STEPS.indexOf(target);
      const serverIdx = BEFORE_STEPS.indexOf(serverNext);
      // Можем уйти назад только на шаг, который ниже текущего серверного.
      return targetIdx >= 0 && (serverIdx < 0 || targetIdx < serverIdx);
    },
    [state, serverNext],
  );

  const goBackTo = useCallback(
    (target: NextStep) => {
      if (canGoBack(target)) setOverride(target);
    },
    [canGoBack],
  );

  const clearOverride = useCallback(() => setOverride(null), []);

  return { current, canGoBack, goBackTo, clearOverride };
}
