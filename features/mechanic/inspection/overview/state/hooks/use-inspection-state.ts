"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import {
  getInspectionState,
  type InspectionState,
  selectInspectionState,
  setInspectionError,
  setInspectionPending,
  setInspectionState,
} from "@/entities/mechanic/inspection/flow";

// Дубль flow-варианта (см. `features/mechanic/inspection/flow/state/`).
// Слайс редакса один и тот же — обе версии хука дёргают одни и те же
// селекторы/action-ы из entities. Дублируем только обёртку, чтобы
// active-страница и flow-pipeline были независимы на уровне features.
//
// Главный хук overview-страницы: загружает /state на маунт и даёт
// refetch() — нужен после WS-обновлений и навигации из flow обратно.
export function useInspectionState(rentalId: string) {
  const dispatch = useAppDispatch();
  const state = useAppSelector(selectInspectionState(rentalId));
  const [loading, setLoading] = useState<boolean>(!state);
  const [error, setError] = useState<string | null>(null);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  const refetch = useCallback(async (): Promise<InspectionState | null> => {
    if (!rentalId) {
      setLoading(false);
      return null;
    }
    dispatch(setInspectionPending({ rentalId, pending: true }));
    setError(null);
    try {
      const fresh = await getInspectionState(rentalId);
      if (!aliveRef.current) return fresh;
      dispatch(setInspectionState(fresh));
      return fresh;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (aliveRef.current) {
        setError(msg);
        dispatch(setInspectionError({ rentalId, error: msg }));
      }
      return null;
    } finally {
      if (aliveRef.current) {
        dispatch(setInspectionPending({ rentalId, pending: false }));
        setLoading(false);
      }
    }
  }, [dispatch, rentalId]);

  useEffect(() => {
    if (!rentalId) return;
    void refetch();
  }, [refetch, rentalId]);

  const applyFresh = useCallback(
    (fresh: InspectionState) => {
      dispatch(setInspectionState(fresh));
    },
    [dispatch],
  );

  return { state, loading, error, refetch, applyFresh };
}
