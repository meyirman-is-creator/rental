"use client";

import { useCallback, useState } from "react";
import { sendRentCommand } from "@/entities/client/rent/drive";
import type { RentCommand } from "@/entities/client/rent/drive";

// Ручная переотправка команды из flow-шага. Отдельный хук, симметричный
// mechanic'скому `use-send-command` — не переиспользуем механский, чтобы
// клиентский пайплайн жил самостоятельно.
export function useSendRentCommand(rentalId: string) {
  const [pending, setPending] = useState<RentCommand | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(
    async (command: RentCommand): Promise<boolean> => {
      setPending(command);
      setError(null);
      try {
        await sendRentCommand(rentalId, command);
        return true;
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        return false;
      } finally {
        setPending(null);
      }
    },
    [rentalId],
  );

  return { send, pending, error };
}
