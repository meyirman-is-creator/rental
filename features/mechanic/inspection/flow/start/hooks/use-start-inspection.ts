"use client";

import { useCallback, useState } from "react";
import { startInspection } from "@/entities/mechanic/inspection/flow";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setInspectionState } from "@/entities/mechanic/inspection/flow";

// /start — на 400 бэк отдаёт человекочитаемый detail (чего не хватает).
// Просто пробрасываем сообщение в error — степпер покажет, а next_step
// подсветит, на каком шаге механик не закрылся.
export function useStartInspectionV2(rentalId: string) {
  const dispatch = useAppDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = useCallback(async () => {
    setPending(true);
    setError(null);
    try {
      const fresh = await startInspection(rentalId);
      dispatch(setInspectionState(fresh));
      return fresh;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return null;
    } finally {
      setPending(false);
    }
  }, [dispatch, rentalId]);

  return { start, pending, error };
}
