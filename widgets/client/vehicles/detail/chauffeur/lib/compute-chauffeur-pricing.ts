import type { Car, AppShowcaseChauffeurInfo } from "@/entities/client/vehicle";
import type { ChauffeurBillKind } from "../model/chauffeur.types";

export const CHAUFFEUR_MAX_HOURLY_UNITS = 48;
export const CHAUFFEUR_MAX_12H_UNITS = 14;

export function getDriverHourlyMinor(ch: AppShowcaseChauffeurInfo): number {
  const h = ch.chauffeur_driver_hourly_amount_minor ?? 0;
  if (h > 0) return Math.round(h);
  const pkg = ch.chauffeur_driver_package_amount_minor ?? 0;
  return pkg > 0 ? Math.round(pkg / 24) : 0;
}

export function getBodyguardHourlyMinor(ch: AppShowcaseChauffeurInfo): number {
  const h = ch.chauffeur_bodyguard_hourly_amount_minor ?? 0;
  if (h > 0) return Math.round(h);
  const unit = ch.chauffeur_bodyguard_unit_amount_minor ?? 0;
  return unit > 0 ? Math.round(unit / 24) : 0;
}

export function clampBodyguardCount(
  ch: AppShowcaseChauffeurInfo,
  value: number
): number {
  const rawMin = ch.chauffeur_bodyguard_count_min ?? 0;
  const rawMax = ch.chauffeur_bodyguard_count_max ?? 0;
  const min = Math.max(1, rawMin);
  const max = Math.max(min, rawMax);
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function resolveEffectiveBillKind(
  car: Car,
  billKind: ChauffeurBillKind
): ChauffeurBillKind {
  const ch = car.chauffeur;
  if (!ch) return billKind;
  const driverHourly = getDriverHourlyMinor(ch);
  const driver12h = Math.round(ch.chauffeur_owner_driver_12h_amount_minor ?? 0);
  const showHourlyTab = driverHourly > 0;
  const show12Tab = driver12h > 0;
  if (showHourlyTab && !show12Tab) return "hourly";
  if (!showHourlyTab && show12Tab) return "12h";
  return billKind;
}

export function getMinTimeUnits(car: Car, kind: ChauffeurBillKind): number {
  if (kind === "12h") return 1;
  const raw = car.hourly_min_hours;
  if (typeof raw === "number" && Number.isFinite(raw) && raw > 0) {
    return Math.max(1, Math.round(raw));
  }
  return 1;
}

export type ChauffeurPricing = {
  ch: AppShowcaseChauffeurInfo;
  currency: string;
  effectiveKind: ChauffeurBillKind;
  showHourlyTab: boolean;
  show12Tab: boolean;
  driverHourly: number;
  driver12h: number;
  carHourly: number;
  mainWithDriver: number;
  bodyguardPart: number;
  showBodyguardOption: boolean;
  bgCountMin: number;
  bgCountMax: number;
  bodyguardLineTotal: number;
  chauffeurTotal: number;
  tabHourlyCombined: number;
  tab12Combined: number;
  minUnits: number;
  maxUnits: number;
  bodyguardCountForApi: number;
} | null;

export function computeChauffeurPricing(args: {
  car: Car;
  billKind: ChauffeurBillKind;
  units: number;
  bodyguardOn: boolean;
  bodyguardCount: number;
}): ChauffeurPricing {
  const { car, billKind, units, bodyguardOn, bodyguardCount } = args;
  const ch = car.chauffeur;
  if (!ch) return null;

  const driverHourly = getDriverHourlyMinor(ch);
  const driver12h = Math.round(ch.chauffeur_owner_driver_12h_amount_minor ?? 0);
  const carHourly = Math.round(car.price_per_hour ?? 0);
  const showHourlyTab = driverHourly > 0;
  const show12Tab = driver12h > 0;
  const effectiveKind: ChauffeurBillKind =
    showHourlyTab && !show12Tab
      ? "hourly"
      : !showHourlyTab && show12Tab
        ? "12h"
        : billKind;

  const mainWithDriver =
    effectiveKind === "hourly"
      ? carHourly * units + driverHourly * units
      : driver12h * units;

  const bgHourly = getBodyguardHourlyMinor(ch);
  const bg12h = Math.round(ch.chauffeur_owner_bodyguard_12h_amount_minor ?? 0);
  const bodyguardPart =
    effectiveKind === "hourly" ? bgHourly * units : bg12h * units;
  const showBodyguardOption =
    (ch.chauffeur_bodyguard_count_max ?? 0) > 0 && bodyguardPart > 0;
  const bgCountMin = Math.max(1, ch.chauffeur_bodyguard_count_min ?? 0);
  const bgCountMax = Math.max(bgCountMin, ch.chauffeur_bodyguard_count_max ?? 0);
  const bodyguardLineTotal =
    bodyguardOn && bodyguardPart > 0 ? bodyguardPart * bodyguardCount : 0;

  const chauffeurTotal = mainWithDriver + bodyguardLineTotal;
  const bodyguardCountForApi =
    bodyguardOn && showBodyguardOption && bodyguardPart > 0 ? bodyguardCount : 0;

  const tabHourlyCombined = driverHourly + carHourly;
  const tab12Combined = driver12h;
  const minUnits = getMinTimeUnits(car, effectiveKind);
  const maxUnits =
    effectiveKind === "hourly" ? CHAUFFEUR_MAX_HOURLY_UNITS : CHAUFFEUR_MAX_12H_UNITS;

  return {
    ch,
    currency: (ch.chauffeur_currency || "KZT").toUpperCase(),
    effectiveKind,
    showHourlyTab,
    show12Tab,
    driverHourly,
    driver12h,
    carHourly,
    mainWithDriver,
    bodyguardPart,
    showBodyguardOption,
    bgCountMin,
    bgCountMax,
    bodyguardLineTotal,
    chauffeurTotal,
    tabHourlyCombined,
    tab12Combined,
    minUnits,
    maxUnits,
    bodyguardCountForApi,
  };
}
