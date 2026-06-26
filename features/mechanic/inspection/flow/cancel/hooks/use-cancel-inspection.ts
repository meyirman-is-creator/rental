"use client";

import { useCallback, useState } from "react";
import { cancelInspection } from "@/entities/mechanic/inspection/flow";
import { fetchMe } from "@/entities/auth/session";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setInspectionState } from "@/entities/mechanic/inspection/flow";
import { clearActiveInspectionCookie } from "@/entities/mechanic/inspection/shared/lib/active-inspection-cookie";

export function useCancelInspection(rentalId: string) {
  const dispatch = useAppDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancel = useCallback(
    async (reason?: string) => {
      setPending(true);
      setError(null);
      try {
        const fresh = await cancelInspection(rentalId, { reason });
        dispatch(setInspectionState(fresh));

        // 1) Снимаем cookie `azv_me_cache` синхронно — иначе middleware
        //    на следующем переходе снова отправит механика в только что
        //    отменённую инспекцию.
        clearActiveInspectionCookie();

        // 2) Дёргаем /user/me — Redux user обновится (activeInspection: null),
        //    bottom-nav сразу перерисуется без активного осмотра.
        //    `meCacheSyncMiddleware` на `fetchMe.fulfilled` перезапишет
        //    cookie свежим снимком, поэтому SSR на следующем переходе
        //    тоже увидит актуальное состояние.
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

  return { cancel, pending, error };
}
