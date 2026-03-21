export function formatPhone(digits: string): string {
  const d = digits.slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  if (d.length <= 8) return `(${d.slice(0, 3)}) ${d.slice(3, 6)} - ${d.slice(6)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)} - ${d.slice(6, 8)} - ${d.slice(8)}`;
}

export function parseDigits(value: string): string {
  let d = value.replace(/\D/g, "");
  if (d.length === 11 && (d[0] === "8" || d[0] === "7")) d = d.slice(1);
  return d.slice(0, 10);
}
