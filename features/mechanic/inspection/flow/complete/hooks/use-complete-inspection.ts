"use client";

import { useCallback, useState } from "react";
import { completeInspection } from "@/entities/mechanic/inspection/flow";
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
        // Снимаем cookie сразу, чтобы middleware не загонял механика
        // обратно в только что закрытый осмотр.
        clearActiveInspectionCookie();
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
