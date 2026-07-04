"use client";

import { invalidateRentOverview } from "@/entities/client/rent/overview";
import { startReturn, useRentMutation } from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/return/start — клиент нажал «Вернуть машину».
// Идемпотентный на бэке: повторное нажатие безопасно. После успеха
// next_step становится "photos.after.selfie" → Flow рендерит after-фазу.
export function useStartReturn(rentalId: string) {
  return useRentMutation<void>(rentalId, {
    mutate: () => startReturn(rentalId),
    errorTag: "start_return_failed",
    // Бэк выставил return_started_at — overview-кэш устарел, Drive
    // должен сразу подцепить /state и показать прогресс возврата.
    onSuccess: () => {
      invalidateRentOverview(rentalId);
    },
  });
}
