"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  InspectionState,
  NextStep,
} from "@/entities/mechanic/inspection/flow";
import { BEFORE_STEPS } from "./step-meta";

// UI-позиция степпера. Это НЕ источник истины: серверный next_step
// рулит, какой шаг релевантен; локальная позиция — только наложение
// поверх него.
//
// Правила:
//  - При входе/смене next_step фиксируем UI-позицию = next_step,
//    кроме случая "залочено" (`lockedRef`). Лок ставит сам шаг после
//    успешного PATCH /photos: бэк уже переключил next_step, но
//    механику нужно остаться, посмотреть превью/догрузить повреждения
//    и нажать «Далее» сам.
//  - «Назад» разрешено только пока status === 'PENDING' и только на
//    шаги из BEFORE_STEPS, которые идут до текущего серверного next.
//  - `clearOverride` снимает и наложение, и лок — это делает primary
//    «Далее» в StepFooter.
export function useStepperPosition(state: InspectionState | null) {
  const serverNext = state?.next_step ?? null;
  const [override, setOverride] = useState<NextStep | null>(null);
  const lockedRef = useRef(false);

  // Если серверный шаг сменился (после команды + refetch) — сбрасываем
  // локальное наложение, кроме случая, когда мы явно залочили текущий
  // шаг через `lockHere()`.
  useEffect(() => {
    if (lockedRef.current) return;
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
      if (canGoBack(target)) {
        lockedRef.current = false;
        setOverride(target);
      }
    },
    [canGoBack],
  );

  // Зафиксировать текущий UI-шаг, даже если бэк уехал на next.
  // Использует фото-шаг сразу после успешного аплоада: без лока
  // серверный next_step переключил бы экран на следующий шаг, и
  // механик не успел бы посмотреть превью.
  const lockHere = useCallback(() => {
    const target = override ?? serverNext;
    if (!target) return;
    lockedRef.current = true;
    setOverride(target);
  }, [override, serverNext]);

  const clearOverride = useCallback(() => {
    lockedRef.current = false;
    setOverride(null);
  }, []);

  return { current, canGoBack, goBackTo, clearOverride, lockHere };
}
