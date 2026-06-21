"use client";

import { useCallback, useState } from "react";
import {
  ackInspectionGuide,
  setInspectionState,
} from "@/entities/mechanic/inspection/flow";
import { useAppDispatch } from "@/shared/lib/hooks";

// Хук подтверждения шага «Завершение аренды» (POST /guide/ack).
//
// Параллельных пуш-сигналов нет: бэк отдаёт обновлённый InspectionState,
// в котором `checklist.guide_read.ok === true` и `next_step` уезжает на
// `photos.after.interior`. После успеха кладём свежий state в Redux,
// степпер сам шагает дальше по `next_step`.
//
// На ошибку — не откатываем оптимистично, держим текущий state и
// показываем сообщение через `error`. Идемпотентность гарантируется
// бэком, так что повторный вызов не страшен.
export function useAckGuide(rentalId: string) {
  const dispatch = useAppDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ack = useCallback(async () => {
    setPending(true);
    setError(null);
    try {
      const fresh = await ackInspectionGuide(rentalId);
      dispatch(setInspectionState(fresh));
      return fresh;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return null;
    } finally {
      setPending(false);
    }
  }, [dispatch, rentalId]);

  return { ack, pending, error };
}
