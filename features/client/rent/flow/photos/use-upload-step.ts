"use client";

import { useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import {
  uploadRentPhotos,
  setRentError,
  setRentPending,
  setRentState,
  type PhotoCategory,
  type PhotoPhase,
} from "@/entities/client/rent/flow";

// Обёртка над PATCH /photos: один вызов = одна загрузка одной категории.
// На успех dispatch'ит свежий state в slice — степпер увидит next_step
// автоматически.
export function useUploadStep(rentalId: string) {
  const dispatch = useDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(
    async (args: {
      phase: PhotoPhase;
      category: PhotoCategory;
      files: File[];
      overwriteSelfie?: boolean;
      slot?: { name: string; index: number };
    }) => {
      setPending(true);
      setError(null);
      dispatch(setRentPending({ rentalId, pending: true }));
      try {
        const fresh = await uploadRentPhotos(rentalId, args);
        dispatch(setRentState({ rentalId, data: fresh }));
        return fresh;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "upload_failed";
        setError(msg);
        dispatch(setRentError({ rentalId, error: msg }));
        throw e;
      } finally {
        setPending(false);
        dispatch(setRentPending({ rentalId, pending: false }));
      }
    },
    [rentalId, dispatch],
  );

  return { upload, pending, error };
}
