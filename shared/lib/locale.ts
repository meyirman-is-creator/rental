import { type Locale, locales, defaultLocale } from "@/i18n/config";

export function getStoredLocale(): Locale {
  if (typeof document === "undefined") return defaultLocale;
  const match = document.cookie
    .split("; ")
    .find((c) => c.startsWith("locale="));
  const value = match?.split("=")[1];
  return locales.includes(value as Locale) ? (value as Locale) : defaultLocale;
}

export function setLocale(locale: Locale) {
  document.cookie = `locale=${locale};path=/;max-age=${60 * 60 * 24 * 365}`;
  window.location.reload();
}

export const LOCALE_LABELS: Record<Locale, string> = {
  ru: "Русский",
  kz: "Қазақша",
  en: "English",
  zh: "中文",
};
