"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { NativeCamera } from "@/shared/utils/native-camera";
import type { StencilConfig } from "@/shared/types/stencil";
import {
  uploadRentPhotos,
  setRentError,
  setRentPending,
  setRentState,
  type PhotoCategory,
  type PhotoPhase,
} from "@/entities/client/rent/flow";

type CameraType = "front" | "back";

const CAMERA_BY_CATEGORY: Record<PhotoCategory, CameraType> = {
  selfie: "front",
  exterior: "back",
  interior: "back",
  damage_exterior: "back",
  damage_interior: "back",
};

// Дефолтный таймаут `pushFiles` — 60 c. С хорошим соединением аплоад
// одного фото занимает 1-3 c; 60 c — верхняя граница для 3G/edge, дальше
// шансов на успех уже нет и логичнее сообщить об ошибке, чем бесконечно
// крутить лоадер. Компонент может переопределить через `pushFiles(..., { timeoutMs })`.
const DEFAULT_PUSH_TIMEOUT_MS = 60000;

class UploadTimeoutError extends Error {
  constructor(timeoutMs: number) {
    super(`upload timeout after ${timeoutMs}ms`);
    this.name = "UploadTimeoutError";
  }
}

export function useSlotUpload(args: {
  rentalId: string;
  phase: PhotoPhase;
  category: PhotoCategory;
  remaining: number;
  photoTitle?: string;
  onUploadDone?: () => void;
}) {
  const dispatch = useDispatch();
  const [error, setError] = useState<string | null>(null);
  const [activeStencil, setActiveStencil] = useState<StencilConfig | null>(null);
  const [lastPreviewUrl, setLastPreviewUrl] = useState<string | null>(null);
  const lastPreviewRef = useRef<string | null>(null);
  // Колбэк лока берём через ref, чтобы pushFiles не пересоздавался при
  // каждом изменении identity `args.onUploadDone` и всегда видел самый
  // свежий lockHere из useStepperPosition.
  const onUploadDoneRef = useRef<typeof args.onUploadDone>(args.onUploadDone);
  onUploadDoneRef.current = args.onUploadDone;

  const clearStencilSoon = useCallback(() => {
    setTimeout(() => setActiveStencil(null), 120);
  }, []);

  const setPreview = useCallback((file: File | null) => {
    if (lastPreviewRef.current) {
      URL.revokeObjectURL(lastPreviewRef.current);
      lastPreviewRef.current = null;
    }
    if (file) {
      const url = URL.createObjectURL(file);
      lastPreviewRef.current = url;
      setLastPreviewUrl(url);
    } else {
      setLastPreviewUrl(null);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (lastPreviewRef.current) {
        URL.revokeObjectURL(lastPreviewRef.current);
        lastPreviewRef.current = null;
      }
    };
  }, []);

  const captureOnly = useCallback(
    async (opts?: {
      count?: number;
    }): Promise<
      | { kind: "done"; files: File[] }
      | { kind: "fallback" }
      | { kind: "empty" }
    > => {
      const fixed = opts?.count;
      const min = fixed ?? Math.max(1, args.remaining);
      const max = fixed ?? 20;
      const prefix = `${args.phase}_${args.category}`;

      if (!NativeCamera.isAvailable()) {
        return { kind: "fallback" };
      }

      setActiveStencil(null);
      let base64: string[] = [];
      try {
        base64 = await NativeCamera.captureMultiplePhotos(
          min,
          max,
          CAMERA_BY_CATEGORY[args.category],
          undefined,
          args.photoTitle,
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        clearStencilSoon();
        return { kind: "fallback" };
      }
      clearStencilSoon();

      if (!base64.length) return { kind: "empty" };
      const files = NativeCamera.base64ArrayToFiles(base64, prefix);
      return { kind: "done", files };
    },
    [
      args.category,
      args.phase,
      args.photoTitle,
      args.remaining,
      clearStencilSoon,
    ],
  );

  const pushFiles = useCallback(
    async (
      files: File[],
      slot?: { name: string; index: number },
      opts?: { timeoutMs?: number },
    ): Promise<boolean> => {
      if (!files.length) return false;
      const timeoutMs = opts?.timeoutMs ?? DEFAULT_PUSH_TIMEOUT_MS;
      dispatch(setRentPending({ rentalId: args.rentalId, pending: true }));
      let timer: ReturnType<typeof setTimeout> | null = null;
      try {
        const uploadPromise = uploadRentPhotos(args.rentalId, {
          phase: args.phase,
          category: args.category,
          files,
          overwriteSelfie: false,
          slot,
        });
        // Race с таймером — если бэк/сеть висят, отдаём наверх ошибку,
        // чтобы вызывающий пометил слот failed и перестал крутить лоадер.
        // Реальный HTTP-запрос остаётся в fly (мы его не aborts'им),
        // но результат уже не влияет на UI.
        const fresh = await new Promise<Awaited<typeof uploadPromise>>(
          (resolve, reject) => {
            timer = setTimeout(
              () => reject(new UploadTimeoutError(timeoutMs)),
              timeoutMs,
            );
            uploadPromise.then(resolve, reject);
          },
        );
        // Лочим UI-позицию ДО dispatch — иначе свежий next_step
        // моментально утаскивает пользователя на следующий шаг и он
        // не успевает увидеть превью загруженного фото.
        onUploadDoneRef.current?.();
        dispatch(setRentState({ rentalId: args.rentalId, data: fresh }));
        setPreview(files[0]);
        return true;
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        setError(msg);
        dispatch(setRentError({ rentalId: args.rentalId, error: msg }));
        return false;
      } finally {
        if (timer) clearTimeout(timer);
        dispatch(setRentPending({ rentalId: args.rentalId, pending: false }));
      }
    },
    [args.rentalId, args.phase, args.category, dispatch, setPreview],
  );

  return {
    captureOnly,
    pushFiles,
    error,
    activeStencil,
    lastPreviewUrl,
  };
}
