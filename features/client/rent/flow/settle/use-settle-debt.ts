"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import {
  getRentState,
  setRentError,
  setRentPending,
  setRentState,
} from "@/entities/client/rent/flow";

// «Погасить долг» — своего эндпоинта нет. Клиент уходит на /client/wallet
// (?return=...), пополняет кошелёк, возвращается, и мы делаем GET /state.
// Бэк, увидев `effective_balance >= 0`, отдаёт `next_step = "complete"`.
//
// Этот хук:
//   topup() — навигация на wallet с return-url
//   refresh() — после возврата (вызвать на mount страницы settle_debt)
export function useSettleDebt(rentalId: string) {
  const router = useRouter();
  const dispatch = useDispatch();

  const topup = useCallback(() => {
    const back = `/client/rent/${rentalId}/flow`;
    router.push(`/client/wallet?return=${encodeURIComponent(back)}`);
  }, [rentalId, router]);

  const refresh = useCallback(async () => {
    dispatch(setRentPending({ rentalId, pending: true }));
    try {
      const fresh = await getRentState(rentalId);
      dispatch(setRentState({ rentalId, data: fresh }));
      return fresh;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "refresh_failed";
      dispatch(setRentError({ rentalId, error: msg }));
      throw e;
    } finally {
      dispatch(setRentPending({ rentalId, pending: false }));
    }
  }, [rentalId, dispatch]);

  return { topup, refresh };
}
