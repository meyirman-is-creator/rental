"use client";

import { useCallback, useState } from "react";
import {
  signContract,
  type ContractType,
} from "@/entities/mechanic/inspection/flow";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setInspectionState } from "@/entities/mechanic/inspection/flow";

export function useSignContract(rentalId: string) {
  const dispatch = useAppDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sign = useCallback(
    async (contractType: ContractType) => {
      setPending(true);
      setError(null);
      try {
        const fresh = await signContract(rentalId, {
          contract_type: contractType,
        });
        dispatch(setInspectionState(fresh));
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

  return { sign, pending, error };
}
