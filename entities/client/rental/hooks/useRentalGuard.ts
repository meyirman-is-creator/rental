"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectRental } from "../model/selectors";
import { getRouteForStage } from "../lib/getStageNavigation";
import { RentalStage } from "../model/types";

export function useRentalGuard(expectedStage: RentalStage) {
  const rental = useAppSelector(selectRental);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!rental) {
      router.replace("/client/vehicles/map");
      return;
    }
    const expectedRoute = getRouteForStage(rental.stage);
    if (pathname !== expectedRoute) {
      router.replace(expectedRoute);
    }
  }, [rental, pathname, router, expectedStage]);

  const isCorrectStage = rental?.stage === expectedStage;
  return { rental, isCorrectStage };
}
