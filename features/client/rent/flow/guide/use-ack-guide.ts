"use client";

import { ackRentGuide, useRentMutation } from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/guide/ack — клиент подтвердил гайд
// «Завершение аренды». На бэке шлёт `close_locks`. Идемпотентен.
export function useAckRentGuide(rentalId: string) {
  return useRentMutation<void>(rentalId, {
    mutate: () => ackRentGuide(rentalId),
    errorTag: "ack_failed",
  });
}
