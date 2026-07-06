"use client";

import { useEffect, useRef } from "react";
import { useMechanicCommandStatus } from "./command-status-context";

// Хук-адаптер: следит за `(pending, error)` из `useSendCommand` /
// подобного хука и переводит overlay в соответствующее состояние.
// Использовать в компоненте, вызывающем команду:
//
//   const cmd = useSendCommand(rentalId);
//   useTrackMechanicCommand(cmd.pending, cmd.error);
//
// Overlay сам рендерится провайдером над всем flow — компоненту
// достаточно только сообщать статус.
export function useTrackMechanicCommand<C extends string>(
  pending: C | null,
  error: string | null,
): void {
  const overlay = useMechanicCommandStatus();
  const activeCommandRef = useRef<C | null>(null);
  const errorSeenRef = useRef<string | null>(null);

  useEffect(() => {
    // Переход null → command: начало отправки.
    if (pending && activeCommandRef.current !== pending) {
      activeCommandRef.current = pending;
      errorSeenRef.current = null;
      overlay.showSending({ command: pending });
      return;
    }
    // Переход command → null: завершение (успех или ошибка).
    if (!pending && activeCommandRef.current) {
      const finished = activeCommandRef.current;
      activeCommandRef.current = null;
      if (error && errorSeenRef.current !== error) {
        errorSeenRef.current = error;
        overlay.showFailed({ command: finished, errorMessage: error });
      } else {
        overlay.showSent({ command: finished });
      }
    }
  }, [pending, error, overlay]);
}
