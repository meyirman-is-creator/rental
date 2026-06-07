import { COUNTRIES, type Country, getCountryByIso2, DEFAULT_COUNTRY_ISO2 } from "./countries";

/**
 * Достаёт E.164-номер (без "+") из строки поиска и определяет страну.
 * Поддерживает все страны из COUNTRIES.
 */
export function parseE164(raw: string | null | undefined): {
  country: Country;
  national: string;
} {
  const fallback = getCountryByIso2(DEFAULT_COUNTRY_ISO2) ?? COUNTRIES[0];
  if (!raw) return { country: fallback, national: "" };

  const digits = raw.replace(/\D/g, "");
  if (!digits) return { country: fallback, national: "" };

  // Сортируем по длине dialCode (длиннее — раньше), чтобы "971" не совпал с "97" и т.д.
  const sorted = [...COUNTRIES].sort(
    (a, b) => b.dialCode.length - a.dialCode.length
  );

  for (const c of sorted) {
    if (digits.startsWith(c.dialCode)) {
      const national = digits.slice(c.dialCode.length);
      if (
        national.length >= c.minLength &&
        national.length <= c.maxLength
      ) {
        return { country: c, national };
      }
    }
  }

  // Fallback: пытаемся подобрать страну только по dialCode, даже если длина не сошлась.
  for (const c of sorted) {
    if (digits.startsWith(c.dialCode)) {
      return { country: c, national: digits.slice(c.dialCode.length) };
    }
  }

  return { country: fallback, national: digits };
}

/** "+<dialCode> <national digits grouped>" — для показа пользователю на verify-sms. */
export function formatE164ForDisplay(raw: string | null | undefined): string {
  const { country, national } = parseE164(raw);
  if (!national) return "+" + country.dialCode;
  const grouped = groupNational(national);
  return `+${country.dialCode} ${grouped}`;
}

function groupNational(national: string): string {
  const d = national;
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)} ${d.slice(3)}`;
  if (d.length <= 8) return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
  return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8)}`;
}
