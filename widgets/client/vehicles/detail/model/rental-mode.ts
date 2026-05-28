import type { Car } from "@/entities/client/vehicle";

type RentalDriverMode = "CLASSIC_ONLY" | "CHAUFFEUR_ONLY" | "BOTH";

function normalize(car: Car): RentalDriverMode {
  const raw = car.chauffeur?.rental_driver_mode;
  if (raw === "CHAUFFEUR_ONLY" || raw === "BOTH") return raw;
  return "CLASSIC_ONLY";
}

export function isClassicOnly(car: Car): boolean {
  return normalize(car) === "CLASSIC_ONLY";
}

export function isChauffeurOnly(car: Car): boolean {
  return normalize(car) === "CHAUFFEUR_ONLY";
}

export function isBoth(car: Car): boolean {
  return normalize(car) === "BOTH";
}
