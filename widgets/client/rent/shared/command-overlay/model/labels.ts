// Клиентские подписи GPS-команд для overlay. Отдельные строки, а не
// импорт из механского пакета — mechanic/client разъезжаются по tone
// (клиенту — «Открываем двери», механику — «Открытие замков»).
export const CLIENT_COMMAND_LABELS: Record<string, string> = {
  open_locks: "Открываем двери",
  close_locks: "Закрываем машину",
  give_key: "Выдаём ключ",
  take_key: "Забираем ключ",
  final_lock: "Запираем машину",
  interior: "Готовим машину к поездке",
  selfie_exterior: "Открываем + выдаём ключ",
  complete_selfie_interior: "Забираем ключ + запираем",
  complete_exterior: "Забираем ключ + запираем",
};

export function labelForClientCommand(command: string): string {
  return CLIENT_COMMAND_LABELS[command] ?? command;
}
