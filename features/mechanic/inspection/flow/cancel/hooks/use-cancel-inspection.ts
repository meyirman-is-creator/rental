"use client";

import { useCallback, useState } from "react";
import { cancelInspection } from "@/entities/mechanic/inspection/flow";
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
        // Снимаем cookie — иначе middleware на следующем переходе
        // снова отправит механика в эту инспекцию.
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

  return { cancel, pending, error };
}
