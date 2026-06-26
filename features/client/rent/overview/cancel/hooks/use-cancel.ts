"use client";

import { useState, useCallback } from "react";
import { useDispatch } from "react-redux";
import { cancelRental } from "@/entities/client/rent/flow";
import { setRentState, setRentPending, setRentError } from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/cancel + dispatch свежего state.
// reason — текстовый комментарий, опционально.
export function useCancelRent(rentalId: string) {
  const dispatch = useDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(
    async (reason?: string) => {
      setPending(true);
      setError(null);
      dispatch(setRentPending({ rentalId, pending: true }));
      try {
        const fresh = await cancelRental(rentalId, reason ? { reason } : {});
        dispatch(setRentState({ rentalId, data: fresh }));
        return fresh;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "cancel_failed";
        setError(msg);
        dispatch(setRentError({ rentalId, error: msg }));
        throw e;
      } finally {
        setPending(false);
        dispatch(setRentPending({ rentalId, pending: false }));
      }
    },
    [rentalId, dispatch],
  );

  return { run, pending, error };
}
