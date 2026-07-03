"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ManualCommand } from "@/entities/mechanic/inspection/flow";
import { sendCommand } from "@/entities/mechanic/inspection/flow";
import { triggerHaptic } from "./lib/haptic";

export interface KeyCommand {
  runCommand: (
    command: ManualCommand,
    optimistic: () => void,
    rollback: () => void,
  ) => Promise<void>;
  pending: ManualCommand | null;
  error: string | null;
}

// Общий транспорт команд пульта: pending / error / haptic / rollback.
// Инвариант: одновременно только одна команда в полёте (setPending
// показывает какая именно — по нему UI лочит соответствующую кнопку).
// Ошибка и rollback вызываются только если хук ещё смонтирован
// (aliveRef) — иначе setState на unmounted компоненте.
export function useKeyCommand(rentalId: string): KeyCommand {
  const [pending, setPending] = useState<ManualCommand | null>(null);
  const [error, setError] = useState<string | null>(null);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, [rentalId]);

  const runCommand = useCallback(
    async (
      command: ManualCommand,
      optimistic: () => void,
      rollback: () => void,
    ) => {
      setPending(command);
      setError(null);
      // Тактильный отклик в момент нажатия, до сетевого запроса —
      // механик чувствует «команда ушла», даже если связь медленная.
      // Разные паттерны: ключ — лёгкий клик, открытие — средний,
      // закрытие — двойной (это самое «весомое» действие, защищаемся
      // от случайного запирания самого себя).
      triggerHaptic(command);
      optimistic();
      try {
        await sendCommand(rentalId, { command });
      } catch (e) {
        if (aliveRef.current) {
          rollback();
          setError(e instanceof Error ? e.message : String(e));
        }
      } finally {
        if (aliveRef.current) setPending(null);
      }
    },
    [rentalId],
  );

  return { runCommand, pending, error };
}
