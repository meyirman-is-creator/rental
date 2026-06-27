"use client";

import { useState, useCallback } from "react";
import { useDispatch } from "react-redux";
import { invalidateRentOverview } from "@/entities/client/rent/overview";
import {
  startReturn,
  setRentState,
  setRentPending,
  setRentError,
} from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/return/start — клиент нажал «Вернуть машину».
// Идемпотентный на бэке: повторное нажатие безопасно. После успеха
// next_step становится "photos.after.selfie" → Flow рендерит after-фазу.
export function useStartReturn(rentalId: string) {
  const dispatch = useDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async () => {
    setPending(true);
    setError(null);
    dispatch(setRentPending({ rentalId, pending: true }));
    try {
      const fresh = await startReturn(rentalId);
      dispatch(setRentState({ rentalId, data: fresh }));
      // Бэк выставил `return_started_at` — overview-кэш устарел, Drive
      // должен сразу подцепить /state и показать прогресс возврата.
      invalidateRentOverview(rentalId);
      return fresh;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "start_return_failed";
      setError(msg);
      dispatch(setRentError({ rentalId, error: msg }));
      throw e;
    } finally {
      setPending(false);
      dispatch(setRentPending({ rentalId, pending: false }));
    }
  }, [rentalId, dispatch]);

  return { run, pending, error };
}
