/**
 * Форматирует сумму в тенге как "1 234 ₸". Если withSign=true — добавляет
 * "+ " / "− " префикс (Unicode минус, чтобы выглядело как в дизайне).
 */
export function formatTenge(value: number, withSign = false): string {
  const rounded = Math.round(value);
  const abs = Math.abs(rounded);
  const formatted = abs
    .toLocaleString("ru-RU")
    .replace(/\u00a0/g, " ")
    .replace(/,/g, " ");
  if (!withSign) return `${formatted} ₸`;
  if (rounded > 0) return `+ ${formatted} ₸`;
  if (rounded < 0) return `− ${formatted} ₸`;
  return `${formatted} ₸`;
}

export function formatHHMM(iso: string): string {
  const d = new Date(iso);
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}
