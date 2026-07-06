// Локализованные подписи GPS-команд, показываемые в overlay механика.
// Заведены как обычный объект (без i18n-ключей), чтобы overlay был
// self-contained — Provider не тянет useTranslations.
export const MECHANIC_COMMAND_LABELS: Record<string, string> = {
  open_locks: "Открытие замков",
  close_locks: "Закрытие замков",
  give_key: "Выдача ключа",
  take_key: "Забор ключа",
  final_lock: "Финальная блокировка",
  selfie_exterior: "Открытие + выдача ключа",
  interior: "Разблокировка двигателя",
  complete_selfie_interior: "Забор ключа + запирание",
  complete_exterior: "Забор ключа + запирание",
  unlock_engine: "Разблокировка двигателя",
  lock_engine: "Блокировка двигателя",
};

export function labelForMechanicCommand(command: string): string {
  return MECHANIC_COMMAND_LABELS[command] ?? command;
}
