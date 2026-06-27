"use client";

import { useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import { fetchMe } from "@/entities/auth/session";
import { useAppDispatch } from "@/shared/lib/hooks";
import { invalidateRentOverview } from "@/entities/client/rent/overview";
import {
  completeRental,
  setRentError,
  setRentPending,
  setRentState,
} from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/complete — финал. Деньги уже зафиксированы на
// подпись 7_2; здесь только rating/comment + переход в COMPLETED.
export function useCompleteRent(rentalId: string) {
  const dispatch = useDispatch();
  const appDispatch = useAppDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(
    async (payload: { rating?: number; comment?: string } = {}) => {
      setPending(true);
      setError(null);
      dispatch(setRentPending({ rentalId, pending: true }));
      try {
        const fresh = await completeRental(rentalId, payload);
        dispatch(setRentState({ rentalId, data: fresh }));
        // Аренда закрыта — старый overview больше не релевантен.
        invalidateRentOverview(rentalId);

        // Перезагружаем /user/me — Redux user обновится:
        // `activeRental: null`. Это критично для `ClientBottomNav`,
        // который читает `user.activeRental` напрямую и без рефреша
        // продолжает показывать закрытую аренду как активную (аватар
        // машины во второй вкладке). `meCacheSyncMiddleware` на
        // `fetchMe.fulfilled` сам перепишет cookie `azv_me_cache`.
        await appDispatch(fetchMe());

        return fresh;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "complete_failed";
        setError(msg);
        dispatch(setRentError({ rentalId, error: msg }));
        throw e;
      } finally {
        setPending(false);
        dispatch(setRentPending({ rentalId, pending: false }));
      }
    },
    [rentalId, dispatch, appDispatch],
  );

  return { run, pending, error };
}
