"use client";

import { useEffect, useRef } from "react";
import { useClientCommandStatus } from "./command-status-context";

// Хук-адаптер: следит за `(pending, error)` из клиентских хуков
// (`useSendRentCommand`, `useSignRentContract`, `useAckRentGuide`,
// `useCompleteRent` и т.п.) и двигает overlay.
//
//   const cmd = useSendRentCommand(rentalId);
//   useTrackClientCommand(cmd.pending, cmd.error);
//
// Provider живёт на верхнем уровне page-layer (rent-flow / rent-drive),
// компонентам достаточно только этого хука.
export function useTrackClientCommand<C extends string>(
  pending: C | null,
  error: string | null,
): void {
  const overlay = useClientCommandStatus();
  const activeCommandRef = useRef<C | null>(null);
  const errorSeenRef = useRef<string | null>(null);

  useEffect(() => {
    if (pending && activeCommandRef.current !== pending) {
      activeCommandRef.current = pending;
      errorSeenRef.current = null;
      overlay.showSending({ command: pending });
      return;
    }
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
