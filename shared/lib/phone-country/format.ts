import type { Country } from "./countries";

/** Группирует цифры по 3-3-2-2 для отображения внутри инпута. */
export function formatNationalDigits(digits: string, country: Country): string {
  const max = country.maxLength;
  const d = digits.slice(0, max);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)} ${d.slice(3)}`;
  if (d.length <= 8) return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
  return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8)}`;
}

/** Парсит ввод пользователя — оставляет только цифры, обрезает лидирующий 0 / код страны если ввели целиком. */
export function parseNationalDigits(value: string, country: Country): string {
  let d = value.replace(/\D/g, "");
  // Если пользователь ввёл свой код страны в начале — убираем его
  if (d.startsWith(country.dialCode) && d.length > country.maxLength) {
    d = d.slice(country.dialCode.length);
  }
  // Многие пишут лидирующий 0 (например, в UK)
  if (d.startsWith("0") && d.length > 1) {
    d = d.slice(1);
  }
  return d.slice(0, country.maxLength);
}

export function isValidNationalDigits(digits: string, country: Country): boolean {
  return digits.length >= country.minLength && digits.length <= country.maxLength;
}

/** Собирает E.164 (без +): "<dialCode><national>". */
export function buildE164(digits: string, country: Country): string {
  return `${country.dialCode}${digits}`;
}

/**
 * Сгенерировать пример-плейсхолдер для инпута номера под выбранную страну.
 * Использует ту же группировку, что и `formatNationalDigits`, но с цифрами 0
 * (визуально воспринимается как "номер-маска": "000 000 00 00").
 */
export function placeholderForCountry(country: Country): string {
  const filler = "0".repeat(country.maxLength);
  return formatNationalDigits(filler, country);
}
