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

export function formatClientTripDate(value: string | null | undefined): string {
  const d = parseIsoSafe(value);
  if (!d) return "";
  return `${d.getDate()} ${MONTH_LABELS_RU[d.getMonth()]} ${d.getFullYear()} г.`;
}

export function formatClientTripTimeRange(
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

export function formatClientTripMinutesCompact(
  minutes: number | null | undefined,
): string {
  const value = Math.max(0, Math.trunc(minutes ?? 0));
  return String(value);
}

export function formatClientTripMoney(
  amount: number | null | undefined,
): string {
  const value = Math.trunc(amount ?? 0);
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const withSpaces = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${sign}${withSpaces} ₸`;
}

/** `20:30` из ISO. Пустая строка, если значение невалидно. */
export function formatClientTripTimeHM(
  value: string | null | undefined,
): string {
  const d = parseIsoSafe(value);
  if (!d) return "";
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/**
 * Длительность в «человеческом» виде:
 *  - < 60 мин → `35 мин.`
 *  - < 24 ч   → `1 час 35 мин.`  (часов без минут → `2 часа`)
 *  - ≥ 24 ч   → `2 дн.`
 * Nullish → пустая строка.
 */
export function formatClientTripDurationHuman(
  minutes: number | null | undefined,
): string {
  if (minutes == null || !Number.isFinite(minutes)) return "";
  const total = Math.max(0, Math.trunc(minutes));
  if (total === 0) return "0 мин.";

  if (total >= 24 * 60) {
    const days = Math.floor(total / (24 * 60));
    return `${days} дн.`;
  }

  const hours = Math.floor(total / 60);
  const mins = total % 60;

  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours} ${pluralHours(hours)}`);
  if (mins > 0) parts.push(`${mins} мин.`);
  return parts.join(" ");
}

function pluralHours(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "час";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "часа";
  return "часов";
}

/** `9 ноября 2025, 15:43` — для таймлайна. */
export function formatClientTripDateTime(
  value: string | null | undefined,
): string {
  const d = parseIsoSafe(value);
  if (!d) return "";
  return `${d.getDate()} ${MONTH_LABELS_RU[d.getMonth()]} ${d.getFullYear()}, ${pad2(
    d.getHours(),
  )}:${pad2(d.getMinutes())}`;
}
