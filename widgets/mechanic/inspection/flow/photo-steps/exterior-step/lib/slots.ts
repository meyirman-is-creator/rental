// 6 базовых ракурсов по часовой стрелке от капота через левую сторону.
// Порядок задан UX-требованием — это и нумерация кнопок (1..6), которую
// видит механик. Координаты в процентах от карточки — вёрстка стабильна
// на любом экране, кнопка центрирована через translate(-50%, -50%).
export const BASE_SLOTS: Array<{ left: string; top: string; key: string }> = [
  { key: "front", left: "50%", top: "8%" },
  { key: "front-left", left: "12%", top: "30%" },
  { key: "rear-left", left: "12%", top: "70%" },
  { key: "rear", left: "50%", top: "92%" },
  { key: "rear-right", left: "88%", top: "70%" },
  { key: "front-right", left: "88%", top: "30%" },
];

export const BASE_TOTAL = BASE_SLOTS.length;
export { DAMAGE_PHOTO_LIMIT as DAMAGE_LIMIT } from "@/entities/mechanic/inspection/shared/constants";

// Slot из URL: `/slot_<name>_<index>/`. Совпадает с regex'ом на бэке.
const SLOT_URL_RE = /\/slot_([a-z0-9_-]+?)_(\d+)\//;
export function extractSlot(
  url: string,
): { name: string; index: number } | null {
  const m = url.replace(/\\/g, "/").match(SLOT_URL_RE);
  if (!m) return null;
  return { name: m[1], index: parseInt(m[2], 10) };
}
