"use client";

import { useCallback, useState } from "react";
import {
  acceptIncomingRequest,
  rejectIncomingRequest,
  type AcceptRequestResponseDto,
} from "@/entities/client/guarantor";

interface UseRespondRequestState {
  pendingId: string | null;
  pendingKind: "accept" | "reject" | null;
  error: string | null;
  accept: (id: string) => Promise<AcceptRequestResponseDto | null>;
  reject: (id: string) => Promise<boolean>;
  resetError: () => void;
}

export function useRespondRequest(): UseRespondRequestState {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [pendingKind, setPendingKind] = useState<"accept" | "reject" | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  const accept = useCallback(
    async (id: string): Promise<AcceptRequestResponseDto | null> => {
      setPendingId(id);
      setPendingKind("accept");
      setError(null);
      try {
        return await acceptIncomingRequest(id);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        return null;
      } finally {
        setPendingId(null);
        setPendingKind(null);
      }
    },
    [],
  );

  const reject = useCallback(async (id: string): Promise<boolean> => {
    setPendingId(id);
    setPendingKind("reject");
    setError(null);
    try {
      await rejectIncomingRequest(id);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return false;
    } finally {
      setPendingId(null);
      setPendingKind(null);
    }
  }, []);

  return {
    pendingId,
    pendingKind,
    error,
    accept,
    reject,
    resetError: () => setError(null),
  };
}
