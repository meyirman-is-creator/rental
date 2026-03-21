export function formatPhoneForDisplay(digits: string): string {
  if (digits.length < 3) return digits;
  if (digits.length < 6) return `+7 (${digits.slice(0, 3)}) ${digits.slice(3)}`;
  if (digits.length < 8)
    return `+7 (${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6)}`;
  return `+7 (${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`;
}

export function parsePhoneFromSearch(phone: string | null): string {
  if (!phone) return "";
  const d = phone.replace(/\D/g, "");
  if (d.length === 11 && (d[0] === "8" || d[0] === "7")) return d.slice(1);
  return d.slice(0, 10);
}
