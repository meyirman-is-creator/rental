/** Форматирование телефона для отображения (KZ: +7 (XXX) XX XX XX). */
export function formatPhoneDisplay(raw: string | null | undefined): string {
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  const trimmed =
    digits.length === 11 && (digits[0] === "7" || digits[0] === "8")
      ? digits.slice(1)
      : digits;
  if (trimmed.length !== 10) return raw;
  return `+7 (${trimmed.slice(0, 3)}) ${trimmed.slice(3, 6)} ${trimmed.slice(6, 8)} ${trimmed.slice(8)}`;
}
