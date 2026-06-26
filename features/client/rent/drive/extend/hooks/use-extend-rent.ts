"use client";

import { useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import {
  extendRental,
  setRentError,
  setRentPending,
  setRentState,
} from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/extend — продление суточной аренды на N дней.
// На бэке списывает добивку (CP4). Owner — без списания.
export function useExtendRent(rentalId: string) {
  const dispatch = useDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(
    async (days: number) => {
      setPending(true);
      setError(null);
      dispatch(setRentPending({ rentalId, pending: true }));
      try {
        const fresh = await extendRental(rentalId, { days });
        dispatch(setRentState({ rentalId, data: fresh }));
        return fresh;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "extend_failed";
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
