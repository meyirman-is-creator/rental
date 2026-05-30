"use client";

import { useCallback, useState } from "react";
import { authPostJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";

/**
 * POST /mechanic/complete-delivery
 * Бэк сам находит активную DELIVERING_IN_PROGRESS этого механика — id передавать не нужно.
 * Используем vehicle.id только как pendingId, чтобы заблокировать кнопку конкретной карточки.
 */
export function useMarkDelivered() {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const markDelivered = useCallback(async (vehicleId: string | null) => {
    if (!vehicleId) return false;
    setPendingId(vehicleId);
    setError(null);
    try {
      const origin = getRestApiOrigin();
      await authPostJson(`${origin}/mechanic/complete-delivery`);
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
