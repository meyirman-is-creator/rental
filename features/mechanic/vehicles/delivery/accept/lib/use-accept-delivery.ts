"use client";

import { useCallback, useState } from "react";
import { authPostJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";

/**
 * POST /mechanic/accept-delivery/{rental_id}
 * Механик принимает заказ доставки — бэк назначает его на rental и переводит в DELIVERY_RESERVED.
 * После успеха WS-снапшот (~2 с) сам обновит fleet.
 */
export function useAcceptDelivery() {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const accept = useCallback(async (rentalId: string | null) => {
    if (!rentalId) return false;
    setPendingId(rentalId);
    setError(null);
    try {
      const origin = getRestApiOrigin();
      await authPostJson(
        `${origin}/mechanic/accept-delivery/${encodeURIComponent(rentalId)}`,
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
