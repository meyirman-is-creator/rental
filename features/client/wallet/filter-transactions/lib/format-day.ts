import type { TxDayGroup, TxDayKey } from "./group-transactions";

const RU_MONTHS_GEN: readonly string[] = [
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

/**
 * Локализует подпись группы транзакций.
 * Для today/yesterday используем переводы из i18n; абсолютные даты пока
 * форматируем по-русски (через RU_MONTHS_GEN). Для дат прошлых лет
 * добавляем год.
 */
export function formatGroupDayLabel(
  group: TxDayGroup,
  translate: (key: TxDayKey) => string,
  now: Date = new Date(),
): string {
  if (group.dayKey === "today") return translate("today");
  if (group.dayKey === "yesterday") return translate("yesterday");
  const d = new Date(`${group.isoDate}T00:00:00`);
  const month = RU_MONTHS_GEN[d.getMonth()];
  const sameYear = d.getFullYear() === now.getFullYear();
  return sameYear
    ? `${d.getDate()} ${month}`
    : `${d.getDate()} ${month} ${d.getFullYear()}`;
}
