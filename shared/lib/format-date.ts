/** ISO / дата в виде `YYYY-MM-DD...` → `DD.MM.YYYY` для отображения. */
export function formatDateDisplay(iso: string | null | undefined): string {
  if (!iso) return "";
  const s = iso.slice(0, 10);
  const parts = s.split("-");
  if (parts.length !== 3) return iso;
  const [y, m, d] = parts;
  return `${d}.${m}.${y}`;
}

export function isDatePassed(iso: string | null | undefined): boolean {
  if (!iso) return false;
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return false;
  return t < Date.now();
}
