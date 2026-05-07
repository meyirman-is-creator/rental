"use client";

import { useCallback, useState } from "react";
import { authPostJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";

interface StartInspectionResponse {
  inspection_id?: string;
  id?: string;
}

export function useStartInspection() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = useCallback(
    async (carId: string): Promise<string | null> => {
      if (!carId) return null;
      setPending(true);
      setError(null);
      try {
        const origin = getRestApiOrigin();
        const data = await authPostJson<StartInspectionResponse>(
          `${origin}/mechanic/inspections/start`,
          { car_id: carId },
        );
        return data.inspection_id ?? data.id ?? null;
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        return null;
      } finally {
        setPending(false);
      }
    },
    [],
  );

  return { start, pending, error };
}
