const MONTH_LABELS_RU = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function parseIsoSafe(value: string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

export function formatTripDate(value: string | null | undefined): string {
  const d = parseIsoSafe(value);
  if (!d) return "";
  return `${d.getDate()} ${MONTH_LABELS_RU[d.getMonth()]} ${d.getFullYear()} г.`;
}

export function formatTripTimeRange(
  start: string | null | undefined,
  end: string | null | undefined,
): string {
  const s = parseIsoSafe(start);
  const e = parseIsoSafe(end);
  const fmt = (d: Date) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  if (s && e) return `${fmt(s)} - ${fmt(e)}`;
  if (s) return fmt(s);
  if (e) return fmt(e);
  return "";
}

export function formatMinutesCompact(minutes: number | null | undefined): string {
  const value = Math.max(0, Math.trunc(minutes ?? 0));
  return String(value);
}

export function formatMoney(amount: number | null | undefined): string {
  const value = Math.trunc(amount ?? 0);
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const withSpaces = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${sign}${withSpaces} ₸`;
}
