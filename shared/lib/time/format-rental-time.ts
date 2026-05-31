/**
 * Форматирует ISO-строку из бэкенда (с зоной +05:00, Алматы) в локальное "DD MMM HH:mm".
 * Если дата сегодня — только "HH:mm". Возвращает null при невалидном вводе.
 */
export function formatRentalTime(
  iso: string | null,
  locale: string = "ru",
): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;

  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();

  const time = new Intl.DateTimeFormat(toIntlLocale(locale), {
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);

  if (sameDay) return time;

  const datePart = new Intl.DateTimeFormat(toIntlLocale(locale), {
    day: "2-digit",
    month: "short",
  }).format(d);

  return `${datePart} ${time}`;
}

function toIntlLocale(loc: string): string {
  switch (loc) {
    case "kz":
      return "kk-KZ";
    case "zh":
      return "zh-CN";
    case "en":
      return "en-US";
    default:
      return "ru-RU";
  }
}
