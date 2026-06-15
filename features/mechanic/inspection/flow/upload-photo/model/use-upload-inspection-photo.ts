"use client";

import { useCallback, useState } from "react";
import { authPatchFormData } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";

export function useUploadInspectionPhoto() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(
    async (inspectionId: string, file: File, label?: string) => {
      if (!inspectionId || !file) return false;
      setPending(true);
      setError(null);
      try {
        const origin = getRestApiOrigin();
        const fd = new FormData();
        fd.append("file", file);
        if (label) fd.append("label", label);
        await authPatchFormData(
          `${origin}/mechanic/inspections/${encodeURIComponent(inspectionId)}/photos`,
          fd,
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

  return { upload, pending, error };
}
