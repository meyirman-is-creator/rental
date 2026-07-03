"use client";

import type {
  InspectionTelemetry,
  ManualCommand,
  NextStep,
} from "@/entities/mechanic/inspection/flow";
import { computeKeyGates } from "./lib/step-progress";
import { useKeyCommand } from "./use-key-command";
import { useKeyEvents } from "./use-key-events";
import { useKeyState } from "./use-key-state";

interface UseKeyRemoteResult {
  /** Выдан ли ключ машине. true ↔ двигатель можно завести. */
  issued: boolean;
  /** Замки закрыты. true ↔ двери заперты. */
  locked: boolean;
  /** Текущая в полёте команда (для блокировки соответствующей кнопки). */
  pending: ManualCommand | null;
  error: string | null;
  /** Toggle ключа: если issued → take_key, иначе give_key. */
  toggleKey: () => Promise<void>;
  /** Закрыть замки. */
  lock: () => Promise<void>;
  /** Открыть замки. */
  unlock: () => Promise<void>;
  /**
   * Toggle ключа недоступен — после загрузки after-селфи бэк
   * автоматически отправил take_key. Кнопка остаётся видимой, но
   * залочена, чтобы механик не пытался «вернуть» ключ через панель.
   */
  toggleKeyDisabled: boolean;
  /**
   * Команды open_locks / close_locks недоступны — гайд прочитан,
   * на ack'е ушёл close_locks. До конца осмотра замки не трогаем.
   */
  locksDisabled: boolean;
}

// Фасад пульта ключа: склеивает три специализированных хука
//   - useKeyCommand — pending/error/haptic/rollback для sendCommand
//   - useKeyEvents  — issued + toggleKey (initial fetch событий)
//   - useKeyState   — locked + lock/unlock (telemetry + optimistic)
//
// Команды шлёт через `sendCommand` из flow/api — POST
// /api/v2/mechanic-inspections/{id}/command. Бэк сам ставит атомарную
// Celery-таску. Гейты по next_step вычисляет `computeKeyGates`.
export function useKeyRemoteState(
  rentalId: string,
  telemetry: InspectionTelemetry | null,
  nextStep: NextStep | null,
): UseKeyRemoteResult {
  const gates = computeKeyGates(nextStep);
  const cmd = useKeyCommand(rentalId);
  const events = useKeyEvents(rentalId, gates.toggleKeyDisabled, cmd.runCommand);
  const state = useKeyState(telemetry, gates.locksDisabled, cmd.runCommand);

  return {
    issued: events.issued,
    locked: state.locked,
    pending: cmd.pending,
    error: cmd.error,
    toggleKey: events.toggleKey,
    lock: state.lock,
    unlock: state.unlock,
    toggleKeyDisabled: gates.toggleKeyDisabled,
    locksDisabled: gates.locksDisabled,
  };
}
