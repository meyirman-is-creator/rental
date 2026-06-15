"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getInspectionTelemetry,
  type InspectionTelemetry,
} from "@/entities/mechanic/inspection/flow";

// UX-предупреждение перед /complete: дёрнем телеметрию, покажем
// open-doors/окна/багажник если не закрыто. Сам гейт всё равно на бэке.
export function useTelemetryWarning(rentalId: string, enabled: boolean) {
  const [data, setData] = useState<InspectionTelemetry | null>(null);
  const [pending, setPending] = useState(false);

  const refresh = useCallback(async () => {
    setPending(true);
    try {
      const t = await getInspectionTelemetry(rentalId);
      setData(t);
      return t;
    } catch {
      setData({ available: false, ok: false, errors: [], error: null });
      return null;
    } finally {
      setPending(false);
    }
  }, [rentalId]);

  useEffect(() => {
    if (enabled) void refresh();
  }, [enabled, refresh]);

  return { data, pending, refresh };
}
