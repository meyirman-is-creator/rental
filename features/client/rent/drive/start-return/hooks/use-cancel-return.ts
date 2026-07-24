"use client";

import { invalidateRentOverview } from "@/entities/client/rent/overview";
import { cancelReturn, useRentMutation } from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/return/cancel — клиент передумал завершать аренду.
// Идемпотентный на бэке; 409 при selfie_done / guide_read / not in-use.
// После успеха overview-кэш обнуляется, чтобы Drive схлопнулся обратно в
// pre-return-фазу без ручного перезахода.
export function useCancelReturn(rentalId: string) {
  return useRentMutation<void>(rentalId, {
    mutate: () => cancelReturn(rentalId),
    errorTag: "cancel_return_failed",
    onSuccess: () => {
      invalidateRentOverview(rentalId);
    },
  });
}
