"use client";

import { useCallback, useState } from "react";
import { authPostJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";

interface SubmitInspectionPayload {
  inspectionId: string;
  comment?: string;
}

export function useSubmitInspection() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(
    async ({ inspectionId, comment }: SubmitInspectionPayload) => {
      if (!inspectionId) return false;
      setPending(true);
      setError(null);
      try {
        const origin = getRestApiOrigin();
        await authPostJson(
          `${origin}/mechanic/inspections/${encodeURIComponent(inspectionId)}/submit`,
          { comment: comment ?? null },
        );
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        return false;
      } finally {
        setPending(false);
      }
    },
    [],
  );

  return { submit, pending, error };
}
