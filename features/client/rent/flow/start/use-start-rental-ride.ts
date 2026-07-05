"use client";

import { invalidateRentOverview } from "@/entities/client/rent/overview";
import {
  startRentalRide,
  useRentMutation,
} from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/start — клиент нажал «Старт».
// Списывает advance, переводит машину в IN_USE, ставит start_time.
// Идемпотентен на стороне бэка: повторный вызов при уже стартованной
// аренде возвращает свежий state без побочек.
export function useStartRentalRide(rentalId: string) {
  return useRentMutation<void>(rentalId, {
    mutate: () => startRentalRide(rentalId),
    errorTag: "start_failed",
    onSuccess: () => {
      // Overview кэширует RESERVED-поля (базовая цена, аванс). После
      // старта переходим в IN_USE — сбрасываем кэш, чтобы Drive взял
      // свежие данные.
      invalidateRentOverview(rentalId);
    },
  });
}
