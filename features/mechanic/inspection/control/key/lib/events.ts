export interface KeyEvent {
  type: string;
  payload: { command?: unknown };
  createdAt: string | null;
}

// Из массива событий вычленяем последнюю команду give_key/take_key.
// Бэк по идее отдаёт ASC; на всякий случай не доверяем и сортируем сами
// по createdAt.
export function findLastKeyCommand(
  events: KeyEvent[],
): "give_key" | "take_key" | null {
  const filtered = events.filter(
    (e) =>
      e.type === "command_sent" &&
      (e.payload.command === "give_key" || e.payload.command === "take_key"),
  );
  if (filtered.length === 0) return null;
  filtered.sort((a, b) => {
    const ta = a.createdAt ? Date.parse(a.createdAt) : 0;
    const tb = b.createdAt ? Date.parse(b.createdAt) : 0;
    return ta - tb;
  });
  const last = filtered[filtered.length - 1];
  return last.payload.command as "give_key" | "take_key";
}
