"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getRentState,
  selectRentError,
  selectRentPending,
  selectRentState,
  setRentError,
  setRentPending,
  setRentState,
} from "@/entities/client/rent/flow";

// Главный хук Flow: подписывается на slice по rentalId, при первом
// заходе делает GET /state и кладёт в кэш. Все мутации должны
// dispatch'ить `setRentState` со свежим ответом — этот хук сам ничего
// не рефетчит. Передача пустого rentalId = «выключить хук» (используется
// на Drive: /state нужен только когда возврат уже стартанул).
export function useRentState(rentalId: string) {
  const dispatch = useDispatch();
  const state = useSelector(selectRentState(rentalId));
  const loading = useSelector(selectRentPending(rentalId));
  const error = useSelector(selectRentError(rentalId));

  useEffect(() => {
    if (!rentalId) return;
    if (state) return;
    let cancelled = false;
    dispatch(setRentPending({ rentalId, pending: true }));
    getRentState(rentalId)
      .then((fresh) => {
        if (cancelled) return;
        dispatch(setRentState({ rentalId, data: fresh }));
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        const msg = e instanceof Error ? e.message : "load_failed";
        dispatch(setRentError({ rentalId, error: msg }));
      })
      .finally(() => {
        if (cancelled) return;
        dispatch(setRentPending({ rentalId, pending: false }));
      });
    return () => {
      cancelled = true;
    };
  }, [rentalId, state, dispatch]);

  return { state, loading, error };
}
