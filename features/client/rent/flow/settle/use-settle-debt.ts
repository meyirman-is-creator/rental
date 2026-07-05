"use client";

import { useCallback } from "react";
import { useLocale } from "next-intl";
import { useDispatch } from "react-redux";
import {
  getRentState,
  setRentError,
  setRentPending,
  setRentState,
} from "@/entities/client/rent/flow";
import { launchForteTopup, type PayForteLang } from "@/features/pay/forte";

// «Погасить долг» — своего эндпоинта нет. Клиент открывает /pay/forte
// в СИСТЕМНОМ БРАУЗЕРЕ (Chrome/Safari) через `launchForteTopup` —
// напрямую, без промежуточной остановки на /client/wallet. 3DS-редиректы
// банков после Forte уходят на неизвестные домены, WebView их не
// пропустит — flow нужен вне WebView. После оплаты юзер возвращается
// в приложение и мы делаем GET /state; бэк, увидев `effective_balance
// >= 0`, отдаёт `next_step = "complete"`.
//
// Этот хук:
//   topup(amount) — открывает Forte-пополнение в Chrome с needed суммой
//   refresh()     — вызвать на mount страницы settle_debt (и после возврата)
export function useSettleDebt(rentalId: string) {
  const dispatch = useDispatch();
  const locale = useLocale();

  const topup = useCallback(
    (amount: number) => {
      const back = `/client/rent/${rentalId}/flow`;
      launchForteTopup({
        amount,
        returnUrl: back,
        language: pickForteLang(locale),
      });
    },
    [rentalId, locale],
  );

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

function pickForteLang(locale: string): PayForteLang {
  if (locale === "kz" || locale === "en") return locale;
  return "ru";
}
