"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import type { Car } from "@/entities/client/vehicle";

export function useOrderChauffeur(car: Car) {
  const router = useRouter();
  const phone = car.chauffeur?.chauffeur_manager_phone ?? null;

  return useCallback(() => {
    if (phone) {
      // `tel:` обработает обёртка-ссылка в UI; здесь telemetry / state-side-effects при желании
      return;
    }
    // Фоллбэк: пока нет flow заказа — отправляем пользователя на карту
    router.push("/client/vehicles/map");
  }, [phone, router]);
}
