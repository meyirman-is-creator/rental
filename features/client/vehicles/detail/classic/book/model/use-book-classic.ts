"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import type { Car } from "@/entities/client/vehicle";
import { useAppDispatch } from "@/shared/lib/hooks";
import { createMockRental, setRental } from "@/entities/client/rental";
import type { RentalTariffType } from "@/entities/client/rental";

const MOCK_USER_ID = "mock-user-id";

export function useBookClassic(car: Car, tariff: RentalTariffType) {
  const dispatch = useAppDispatch();
  const router = useRouter();

  return useCallback(() => {
    const rental = createMockRental(car.id, MOCK_USER_ID, "direct", undefined, tariff);
    dispatch(setRental(rental));
    router.push("/client/before-rental/reserved");
  }, [car.id, dispatch, router, tariff]);
}
