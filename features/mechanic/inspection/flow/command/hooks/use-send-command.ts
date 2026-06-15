"use client";

import { useCallback, useState } from "react";
import {
  sendCommand,
  type CommandResult,
  type ManualCommand,
} from "@/entities/mechanic/inspection/flow";

// Ручная переотправка (open_doors|give_key|lock). НЕ дёргаем
// бизнес-эндпоинты повторно — только /command.
export function useSendCommand(rentalId: string) {
  const [pending, setPending] = useState<ManualCommand | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(
    async (command: ManualCommand): Promise<CommandResult | null> => {
      setPending(command);
      setError(null);
      try {
        return await sendCommand(rentalId, { command });
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        return null;
      } finally {
        setPending(null);
      }
    },
    [rentalId],
  );

  return { send, pending, error };
}
