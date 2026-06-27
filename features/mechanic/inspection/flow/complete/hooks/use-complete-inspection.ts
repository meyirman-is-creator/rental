"use client";

import { useCallback, useState } from "react";
import { completeInspection } from "@/entities/mechanic/inspection/flow";
import { fetchMe } from "@/entities/auth/session";
import { invalidateInspectionOverview } from "@/entities/mechanic/inspection/overview";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setInspectionState } from "@/entities/mechanic/inspection/flow";
import { clearActiveInspectionCookie } from "@/entities/mechanic/inspection/shared/lib/active-inspection-cookie";

export function useCompleteInspection(rentalId: string) {
  const dispatch = useAppDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const complete = useCallback(
    async (payload: { rating: number; comment?: string }) => {
      setPending(true);
      setError(null);
      try {
        const fresh = await completeInspection(rentalId, payload);
        dispatch(setInspectionState(fresh));
        // Осмотр закрыт — overview больше не релевантен (status стал
        // COMPLETED). Сбрасываем кэш, чтобы status-router не залип
        // на старом IN_USE при следующем заходе.
        invalidateInspectionOverview(rentalId);

        // 1) Снимаем cookie `azv_me_cache` синхронно, чтобы middleware
        //    при ближайшем редиректе не загнал механика обратно в
        //    только что закрытый осмотр (страховка на случай, если
        //    fetchMe ниже не успеет завершиться до навигации).
        clearActiveInspectionCookie();

        // 2) Перезагружаем `/user/me` — Redux user обновится:
        //    `activeInspection: null`. Это критично для
        //    `MechanicBottomNav`, который читает `user.activeInspection`
        //    напрямую и без рефреша продолжает показывать закрытый
        //    осмотр как активный (с фото машины + плашка-таймер).
        //
        // 3) `meCacheSyncMiddleware` слушает `fetchMe.fulfilled` и
        //    автоматически перезаписывает cookie `azv_me_cache` свежим
        //    снимком user'а — SSR и middleware на следующих переходах
        //    тоже видят актуальное состояние без полного перезахода.
        await dispatch(fetchMe());

        return fresh;
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        return null;
      } finally {
        setPending(false);
      }
    },
    [dispatch, rentalId],
  );

  return { complete, pending, error };
}
