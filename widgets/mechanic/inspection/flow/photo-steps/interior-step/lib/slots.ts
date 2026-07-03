// 4 сиденья как 4 фиксированных слота. Порядок — обход по часовой от
// передне-левого; нумерация (1..4) видна механику на кнопках. Координаты
// в % от карточки — кнопка центрируется через translate(-50%, -50%).
export const SEAT_SLOTS: Array<{ left: string; top: string; key: string }> = [
  { key: "seat-front-left", left: "30%", top: "40%" },
  { key: "seat-front-right", left: "70%", top: "40%" },
  { key: "seat-rear-left", left: "30%", top: "72%" },
  { key: "seat-rear-right", left: "70%", top: "72%" },
];

export const BASE_TOTAL = SEAT_SLOTS.length;
export { DAMAGE_PHOTO_LIMIT as DAMAGE_LIMIT } from "@/entities/mechanic/inspection/shared/constants";

const SLOT_URL_RE = /\/slot_([a-z0-9_-]+?)_(\d+)\//;
export function extractSlot(
  url: string,
): { name: string; index: number } | null {
  const m = url.replace(/\\/g, "/").match(SLOT_URL_RE);
  if (!m) return null;
  return { name: m[1], index: parseInt(m[2], 10) };
}
