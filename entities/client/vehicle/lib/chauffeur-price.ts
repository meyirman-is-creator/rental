import type { AppShowcaseChauffeurInfo } from "../model/showcase-types";

export function chauffeurMinPriceMinor(
  c: AppShowcaseChauffeurInfo | undefined | null,
  hourly_min_hours: number,
): number | null {
  if (!c || !c.chauffeur_enabled || c.rental_driver_mode === "CLASSIC_ONLY") {
    return null;
  }
  const hours = Math.max(1, hourly_min_hours || 1);
  const candidates = [
    c.chauffeur_driver_package_amount_minor,
    c.chauffeur_owner_driver_12h_amount_minor,
    c.chauffeur_driver_hourly_amount_minor * hours,
  ].filter((x) => typeof x === "number" && x > 0);

  if (candidates.length === 0) return null;
  return Math.min(...candidates);
}
