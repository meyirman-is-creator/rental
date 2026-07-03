"use client";

import { useCallback } from "react";
import type {
  PhotoCategory,
  PhotoPhase,
} from "@/entities/mechanic/inspection/flow";
import { usePhotoCapture } from "./use-photo-capture";
import { usePhotoPreview } from "./use-photo-preview";
import { usePhotoUpload } from "./use-photo-upload";

// Композитный хук: capture + upload + preview в одном API.
// Историческое место use-upload-step: используется во всех фото-шагах
// (selfie, exterior, interior). Внутри — три атомарных sub-хука, которые
// можно использовать по отдельности, если шаг хочет более гранулярный
// контроль (пример: exterior вызывает capture и push отдельно, чтобы
// снимать следующий кадр пока предыдущий летит на бэк).
export function useUploadStep(args: {
  rentalId: string;
  phase: PhotoPhase;
  category: PhotoCategory;
  /** Сколько ещё нужно для прохождения шага (need - have). 0 если шаг
   * уже закрыт, но механик хочет догрузить фото повреждения. */
  remaining: number;
  /** Подпись окна камеры в native webview. */
  photoTitle?: string;
  /** Колбэк после каждого успешного PATCH /photos. Используется
   * экранным шагом, чтобы зафиксировать UI-позицию степпера. */
  onUploadDone?: () => void;
}) {
  const capture = usePhotoCapture({
    phase: args.phase,
    category: args.category,
    photoTitle: args.photoTitle,
  });
  const upload = usePhotoUpload({
    rentalId: args.rentalId,
    phase: args.phase,
    category: args.category,
    onUploadDone: args.onUploadDone,
  });
  const preview = usePhotoPreview();

  // captureAndUpload: основная кнопка «Сфотографировать» / «Добавить ещё».
  // По умолчанию — фаза «снять столько, сколько ещё нужно». Опц. `count`
  // используется в exterior-шаге (1 кадр на ракурс).
  const captureAndUpload = useCallback(
    async (opts?: {
      count?: number;
      slot?: { name: string; index: number };
    }) => {
      const fixed = opts?.count;
      const captured = await capture.capture({
        minCount: fixed ?? Math.max(1, args.remaining),
        maxCount: fixed,
      });
      if (captured.kind !== "done") return { kind: captured.kind } as
        | { kind: "fallback" }
        | { kind: "empty" };
      const res = await upload.send(captured.files, false, opts?.slot);
      if (res) preview.setPreview(captured.files[0]);
      return { kind: "done" as const, res };
    },
    [args.remaining, capture, preview, upload],
  );

  // captureOnly: только этап камеры (для exterior — fire-and-forget PATCH
  // делается отдельным push). Принимает legacy-shape `{ count }` — фикс
  // «столько кадров, ни больше ни меньше», удобно для одного ракурса.
  const captureOnly = useCallback(
    async (opts?: { count?: number }) => {
      const fixed = opts?.count;
      return capture.capture({
        minCount: fixed ?? Math.max(1, args.remaining),
        maxCount: fixed ?? (args.category === "selfie" ? 1 : 20),
      });
    },
    [args.category, args.remaining, capture],
  );

  // pushFiles: только PATCH /photos с таймаутом. Не трогает pending.
  const pushFiles = useCallback(
    async (
      files: File[],
      slot?: { name: string; index: number },
      opts?: { timeoutMs?: number },
    ): Promise<boolean> => {
      const res = await upload.push(files, slot, opts);
      if (res) preview.setPreview(files[0]);
      return res !== null;
    },
    [preview, upload],
  );

  // reshootSelfie: перезапись селфи (overwriteSelfie=true в PATCH).
  const reshootSelfie = useCallback(async () => {
    if (args.category !== "selfie") return null;
    const captured = await capture.capture({ minCount: 1, maxCount: 1 });
    if (captured.kind !== "done") {
      return { kind: "fallback" as const, overwriteSelfie: true };
    }
    const res = await upload.send(captured.files, true);
    if (res) preview.setPreview(captured.files[0]);
    return { kind: "done" as const, res };
  }, [args.category, capture, preview, upload]);

  // uploadPicked: путь для <input type=file> фолбэка. Тот же PATCH,
  // отличается только источником File[].
  const uploadPicked = useCallback(
    async (
      picked: File[],
      overwriteSelfie = false,
      slot?: { name: string; index: number },
    ) => {
      const res = await upload.send(picked, overwriteSelfie, slot);
      if (res) preview.setPreview(picked[0]);
      return res;
    },
    [preview, upload],
  );

  return {
    captureAndUpload,
    captureOnly,
    pushFiles,
    reshootSelfie,
    uploadPicked,
    pending: upload.pending,
    error: upload.error ?? capture.error,
    activeStencil: capture.activeStencil,
    lastPreviewUrl: preview.lastPreviewUrl,
  };
}
