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

// Единый хук pipeline: загружает /state на маунт и даёт refetch().
// Используется и flow-pipeline'ом, и overview-страницей — slice один,
// обёртка одна. Так как у проекта нет react-query, рефетч пишем руками:
// после любой мутации шага вызываем await refetch() — slice обновится,
// степпер перерисуется на новом next_step.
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
    // active-page вызывает хук безусловно (rules-of-hooks), даже когда
    // у механика нет активного осмотра — приходит rentalId="". В этом
    // случае фетч приведёт к 404, поэтому короткий guard.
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

  // applyFresh: команды возвращают свежее состояние — кладём сразу в
  // slice, без повторного запроса.
  const applyFresh = useCallback(
    (fresh: InspectionState) => {
      dispatch(setInspectionState(fresh));
    },
    [dispatch],
  );

  return { state, loading, error, refetch, applyFresh };
}
