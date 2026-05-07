"use client";

import { useCallback, useState } from "react";
import { authPostJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";

export function useMarkDelivered() {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const markDelivered = useCallback(async (deliveryId: string) => {
    if (!deliveryId) return false;
    setPendingId(deliveryId);
    setError(null);
    try {
      const origin = getRestApiOrigin();
      await authPostJson(
        `${origin}/mechanic/delivery/items/${encodeURIComponent(deliveryId)}/deliver`,
      );
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      return false;
    } finally {
      setPendingId(null);
    }
  }, []);

  return { markDelivered, pendingId, error };
}
