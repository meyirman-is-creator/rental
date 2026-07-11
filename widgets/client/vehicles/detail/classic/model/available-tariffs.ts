import type { Car } from "@/entities/client/vehicle";
import type { ClassicTariff } from "./classic.types";

// Порядок отображения тарифов в TariffSelector. День всегда есть,
// минуты/часы включаются флагами из /api/v2/app-showcase/cars.
const ORDER: ClassicTariff[] = ["minute", "hour", "day"];

export function availableTariffs(car: Car): ClassicTariff[] {
  return ORDER.filter((tf) => {
    if (tf === "minute") return car.minutes_tariff_enabled !== false;
    if (tf === "hour") return car.hourly_tariff_enabled !== false;
    return true;
  });
}

export function defaultTariff(car: Car): ClassicTariff {
  const tabs = availableTariffs(car);
  return tabs[0] ?? "day";
}
