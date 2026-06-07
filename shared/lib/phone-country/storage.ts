"use client";

import { COUNTRIES, DEFAULT_COUNTRY_ISO2, getCountryByIso2, type Country } from "./countries";

const STORAGE_KEY = "auth.phoneCountry";

export function getStoredCountry(): Country {
  if (typeof window === "undefined") {
    return getCountryByIso2(DEFAULT_COUNTRY_ISO2) ?? COUNTRIES[0];
  }
  try {
    const iso2 = window.localStorage.getItem(STORAGE_KEY);
    if (iso2) {
      const found = getCountryByIso2(iso2);
      if (found) return found;
    }
  } catch {
    // ignore
  }
  return getCountryByIso2(DEFAULT_COUNTRY_ISO2) ?? COUNTRIES[0];
}

export function setStoredCountry(iso2: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, iso2);
  } catch {
    // ignore
  }
}
