"use client";

import { useCallback, useState } from "react";
import { authPostJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";

export function useAcceptDelivery() {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const accept = useCallback(async (deliveryId: string) => {
    if (!deliveryId) return false;
    setPendingId(deliveryId);
    setError(null);
    try {
      const origin = getRestApiOrigin();
      await authPostJson(
        `${origin}/mechanic/delivery/items/${encodeURIComponent(deliveryId)}/accept`,
      );
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      return false;
    } finally {
      setPendingId(null);
    }
  }, []);

  return { accept, pendingId, error };
}
