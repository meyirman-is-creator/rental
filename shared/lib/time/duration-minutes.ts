/**
 * Возвращает количество минут между fromIso и toIso (по умолчанию = now).
 * null при невалидном вводе.
 */
export function durationMinutes(
  fromIso: string | null,
  toIso?: string | null,
): number | null {
  if (!fromIso) return null;
  const from = new Date(fromIso);
  if (Number.isNaN(from.getTime())) return null;
  const to = toIso ? new Date(toIso) : new Date();
  if (Number.isNaN(to.getTime())) return null;
  const ms = to.getTime() - from.getTime();
  return Math.max(0, Math.round(ms / 60000));
}
