"use client";

import { useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import {
  ackRentGuide,
  setRentError,
  setRentPending,
  setRentState,
} from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/guide/ack — клиент подтвердил гайд
// «Завершение аренды». На бэке шлёт `close_locks` (это будет в CP4
// commands.py). Идемпотентен.
export function useAckRentGuide(rentalId: string) {
  const dispatch = useDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async () => {
    setPending(true);
    setError(null);
    dispatch(setRentPending({ rentalId, pending: true }));
    try {
      const fresh = await ackRentGuide(rentalId);
      dispatch(setRentState({ rentalId, data: fresh }));
      return fresh;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "ack_failed";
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
