"use client";

import { cancelRental, useRentMutation } from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/cancel + dispatch свежего state.
// reason — текстовый комментарий, опционально.
export function useCancelRent(rentalId: string) {
  const mutation = useRentMutation<{ reason?: string }>(rentalId, {
    mutate: (payload) => cancelRental(rentalId, payload),
    errorTag: "cancel_failed",
  });
  return {
    ...mutation,
    run: (reason?: string) => mutation.run(reason ? { reason } : {}),
  };
}
