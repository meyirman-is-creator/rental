"use client";

import { invalidateRentOverview } from "@/entities/client/rent/overview";
import {
  signRentContract,
  useRentMutation,
  type ContractType,
} from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/contracts/sign — подпись одного из трёх
// договоров. 7_1 на бэке авто-стартует аренду; 7_2 финализирует
// биллинг. Возвращённый свежий state кладётся в slice.
export function useSignRentContract(rentalId: string) {
  return useRentMutation<ContractType>(rentalId, {
    mutate: (contractType) =>
      signRentContract(rentalId, { contract_type: contractType }),
    errorTag: "sign_failed",
    // 7_1 → бэк выставил started_at, 7_2 → finalized_at/money.
    // Сбрасываем кэш overview, чтобы Drive после редиректа взял
    // свежие данные, а не залипшие RESERVED-significant поля.
    onSuccess: () => {
      invalidateRentOverview(rentalId);
    },
  });
}
