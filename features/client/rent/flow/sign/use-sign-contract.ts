"use client";

import { useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import { invalidateRentOverview } from "@/entities/client/rent/overview";
import {
  signRentContract,
  setRentError,
  setRentPending,
  setRentState,
  type ContractType,
} from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/contracts/sign — подпись одного из трёх
// договоров. 7_1 на бэке авто-стартует аренду; 7_2 финализирует
// биллинг. Возвращённый свежий state кладётся в slice.
export function useSignRentContract(rentalId: string) {
  const dispatch = useDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(
    async (contractType: ContractType) => {
      setPending(true);
      setError(null);
      dispatch(setRentPending({ rentalId, pending: true }));
      try {
        const fresh = await signRentContract(rentalId, {
          contract_type: contractType,
        });
        dispatch(setRentState({ rentalId, data: fresh }));
        // 7_1 → бэк выставил `started_at`, 7_2 → `finalized_at`/money.
        // Сбрасываем кэш overview, чтобы Drive после редиректа взял
        // свежие данные, а не залипшие RESERVED-significant поля.
        invalidateRentOverview(rentalId);
        return fresh;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "sign_failed";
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
