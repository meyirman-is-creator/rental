"use client";

import { extendRental, useRentMutation } from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/extend — продление суточной аренды на N дней.
// На бэке списывает добивку. Owner — без списания.
export function useExtendRent(rentalId: string) {
  return useRentMutation<number>(rentalId, {
    mutate: (days) => extendRental(rentalId, { days }),
    errorTag: "extend_failed",
  });
}
