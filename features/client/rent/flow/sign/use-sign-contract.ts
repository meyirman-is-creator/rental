"use client";

import { invalidateRentOverview } from "@/entities/client/rent/overview";
import {
  signRentContract,
  useRentMutation,
  type ContractType,
} from "@/entities/client/rent/flow";

// POST /api/v2/rent/{id}/contracts/sign — подпись одного из трёх
// договоров. main / 7_1 — только фиксация акта. Старт аренды идёт
// отдельным шагом POST /rent/{id}/start (кнопка «Старт»). 7_2 — тоже
// подпись + повторная финализация; первая финализация происходит на
// guide.read. Возвращённый свежий state кладётся в slice.
export function useSignRentContract(rentalId: string) {
  return useRentMutation<ContractType>(rentalId, {
    mutate: (contractType) =>
      signRentContract(rentalId, { contract_type: contractType }),
    errorTag: "sign_failed",
    // Сбрасываем кэш overview: 7_1 закрывает before-фазу, 7_2 может
    // сдвинуть money за счёт повторного пересчёта.
    onSuccess: () => {
      invalidateRentOverview(rentalId);
    },
  });
}
