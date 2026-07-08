"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import type { Car } from "@/entities/client/vehicle";
import { useAppDispatch } from "@/shared/lib/hooks";
import {
  reserveRental,
  setRentState,
  type RentalType,
} from "@/entities/client/rent/flow";
import { fetchMe } from "@/entities/auth/session";

type RentalTariffType = "minute" | "hour" | "day";

// Маппим клиентский тариф карточки в enum нового rent v2.
function toRentV2Type(t: RentalTariffType): RentalType {
  const v = String(t).toLowerCase();
  if (v.startsWith("hour")) return "hours";
  if (v.startsWith("day")) return "days";
  return "minutes";
}

export interface BookClassicOptions {
  /** Часов аренды — обязательно для tariff="hour". */
  hours?: number;
  /** Дней аренды — обязательно для tariff="day". */
  days?: number;
}

// duration для rent v2: часы — для hours, дни — для days, minutes без.
function resolveDuration(
  tariff: RentalTariffType,
  opts: BookClassicOptions,
): number | null {
  if (tariff === "hour") return Math.max(1, Math.round(opts.hours ?? 1));
  if (tariff === "day") return Math.max(1, Math.round(opts.days ?? 1));
  return null;
}

// Типизированная ошибка бронирования. Бэк возвращает body с
// `detail: { reason, required, available, ... }` для гард-случаев.
export type ReserveErrorReason =
  | "insufficient_balance"
  | "car_not_available"
  | "car_belongs_to_owner"
  | "car_not_found"
  | "unknown";

export interface ReserveError {
  reason: ReserveErrorReason;
  required?: number;
  available?: number;
  message?: string;
}

function parseReserveError(e: unknown): ReserveError {
  if (!(e instanceof Error)) {
    return { reason: "unknown" };
  }
  const raw = e.message ?? "";
  // authPostJson бросает Error с JSON-stringified payload (см.
  // readFastApiError). Парсим, чтобы вытащить структурированный detail.
  try {
    const parsed = JSON.parse(raw);
    const detail = parsed.detail ?? parsed;
    if (detail && typeof detail === "object" && detail.reason) {
      const reason = String(detail.reason);
      const known: ReserveErrorReason[] = [
        "insufficient_balance",
        "car_not_available",
        "car_belongs_to_owner",
        "car_not_found",
      ];
      return {
        reason: (known as string[]).includes(reason)
          ? (reason as ReserveErrorReason)
          : "unknown",
        required:
          typeof detail.required === "number" ? detail.required : undefined,
        available:
          typeof detail.available === "number" ? detail.available : undefined,
        message: typeof detail.message === "string" ? detail.message : undefined,
      };
    }
  } catch {
    // Не JSON — отдадим как unknown с raw-текстом.
  }
  return { reason: "unknown", message: raw };
}

// Бронирование через свежий бэк POST /api/v2/rent/reserve.
//  1. создаёт RentalHistory(status=RESERVED), переводит машину в RESERVED;
//  2. гард баланса (402) → возвращает структурированный error для
//     модального окна (показываем недостачу + кнопку «Пополнить кошелёк»);
//  3. фронт кладёт state в slice + дёргает /user/me для обновления
//     activeRental в bottom-nav;
//  4. редиректит на /client/rent/{rental_id}.
//
// API: `{ book, error, clearError, pending }`. `book` async, возвращает
// true при успехе.
export function useBookClassic(car: Car, tariff: RentalTariffType) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [error, setError] = useState<ReserveError | null>(null);
  const [pending, setPending] = useState(false);

  const book = useCallback(
    async (opts: BookClassicOptions = {}) => {
      setPending(true);
      setError(null);
      try {
        const fresh = await reserveRental({
          car_id: car.id,
          rental_type: toRentV2Type(tariff),
          duration: resolveDuration(tariff, opts),
        });
        dispatch(setRentState(fresh));
        await dispatch(fetchMe());
        router.push(`/client/rent/${fresh.rental_id}`);
        return true;
      } catch (e) {
        setError(parseReserveError(e));
        return false;
      } finally {
        setPending(false);
      }
    },
    [car.id, tariff, dispatch, router],
  );

  const clearError = useCallback(() => setError(null), []);

  return { book, error, clearError, pending };
}
