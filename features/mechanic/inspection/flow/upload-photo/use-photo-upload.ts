"use client";

import { useCallback, useState } from "react";
import { useAppDispatch } from "@/shared/lib/hooks";
import {
  setInspectionState,
  uploadPhotos,
  type PatchPhotosResult,
  type PhotoCategory,
  type PhotoPhase,
} from "@/entities/mechanic/inspection/flow";

import { DEFAULT_PHOTO_PUSH_TIMEOUT_MS as DEFAULT_PUSH_TIMEOUT_MS } from "@/entities/mechanic/inspection/shared/constants";

class UploadTimeoutError extends Error {
  constructor(timeoutMs: number) {
    super(`upload timeout after ${timeoutMs}ms`);
    this.name = "UploadTimeoutError";
  }
}

// Отвечает только за PATCH /photos и dispatch свежего state в slice.
// Даёт две функции:
//   send   — PATCH + pending/error state (used by selfie/interior,
//            где UI ждёт результат перед показом превью).
//   push   — PATCH без глобального pending, с таймаутом (used by
//            exterior — там uploads идут параллельно и лоадер живёт
//            per-slot, а не глобальный).
export function usePhotoUpload(args: {
  rentalId: string;
  phase: PhotoPhase;
  category: PhotoCategory;
  /** Колбэк после каждого успешного PATCH. Экранный шаг лочит через
   *  него UI-позицию степпера ДО dispatch — иначе новый next_step
   *  утаскивает фронт вперёд. */
  onUploadDone?: () => void;
}) {
  const dispatch = useAppDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // send: основной путь. Дёргает PATCH, кладёт fresh state в slice,
  // выставляет pending/error флаги.
  const send = useCallback(
    async (
      files: File[],
      overwriteSelfie = false,
      slot?: { name: string; index: number },
    ): Promise<PatchPhotosResult | null> => {
      if (!files.length) return null;
      setPending(true);
      setError(null);
      try {
        const res: PatchPhotosResult = await uploadPhotos(args.rentalId, {
          phase: args.phase,
          category: args.category,
          files,
          overwriteSelfie,
          slot,
        });
        // Лок ДО dispatch (иначе useStepperPosition сбросит override
        // до того, как lockHere зафиксирует текущий шаг).
        args.onUploadDone?.();
        dispatch(setInspectionState(res.state));
        return res;
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        setError(msg);
        return null;
      } finally {
        setPending(false);
      }
    },
    [args.rentalId, args.phase, args.category, args.onUploadDone, dispatch],
  );

  // push: fire-and-forget PATCH с таймаутом. Не трогает глобальный
  // pending — лоадер живёт в потребителе (per-slot Set). Реальный
  // HTTP-запрос остаётся в fly (не aborts'им), но результат уже не
  // влияет на UI после таймаута.
  const push = useCallback(
    async (
      files: File[],
      slot?: { name: string; index: number },
      opts?: { timeoutMs?: number },
    ): Promise<PatchPhotosResult | null> => {
      if (!files.length) return null;
      const timeoutMs = opts?.timeoutMs ?? DEFAULT_PUSH_TIMEOUT_MS;
      let timer: ReturnType<typeof setTimeout> | null = null;
      try {
        const uploadPromise = uploadPhotos(args.rentalId, {
          phase: args.phase,
          category: args.category,
          files,
          overwriteSelfie: false,
          slot,
        });
        const res = await new Promise<Awaited<typeof uploadPromise>>(
          (resolve, reject) => {
            timer = setTimeout(
              () => reject(new UploadTimeoutError(timeoutMs)),
              timeoutMs,
            );
            uploadPromise.then(resolve, reject);
          },
        );
        args.onUploadDone?.();
        dispatch(setInspectionState(res.state));
        return res;
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        return null;
      } finally {
        if (timer) clearTimeout(timer);
      }
    },
    [args.rentalId, args.phase, args.category, args.onUploadDone, dispatch],
  );

  return { send, push, pending, error, setError };
}
