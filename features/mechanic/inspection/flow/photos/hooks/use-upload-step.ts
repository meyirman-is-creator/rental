"use client";

import { useCallback, useState } from "react";
import { NativeCamera } from "@/shared/utils/native-camera";
import {
  uploadPhotos,
  type PatchPhotosResult,
  type PhotoCategory,
  type PhotoPhase,
} from "@/entities/mechanic/inspection/flow";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setInspectionState } from "@/entities/mechanic/inspection/flow";

// Шаг загрузки фото: открыть камеру (нативную или fallback на input),
// собрать File[], отправить multipart, положить свежий state в slice.

type CameraType = "front" | "back";

const CAMERA_BY_CATEGORY: Record<PhotoCategory, CameraType> = {
  selfie: "front",
  exterior: "back",
  interior: "back",
};

export function useUploadStep(args: {
  rentalId: string;
  phase: PhotoPhase;
  category: PhotoCategory;
  /** Сколько ещё нужно для прохождения шага (need - have). 0 если шаг
   * уже закрыт, но механик хочет догрузить фото повреждения. */
  remaining: number;
  /** Подпись окна камеры в native webview. */
  photoTitle?: string;
}) {
  const dispatch = useAppDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendFiles = useCallback(
    async (files: File[], overwriteSelfie = false) => {
      if (!files.length) return null;
      setPending(true);
      setError(null);
      try {
        const res: PatchPhotosResult = await uploadPhotos(args.rentalId, {
          phase: args.phase,
          category: args.category,
          files,
          overwriteSelfie,
        });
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
    [args.rentalId, args.phase, args.category, dispatch],
  );

  // captureAndUpload: основная кнопка «Сфотографировать» / «Добавить ещё».
  // Минимум выставляем = max(1, remaining), максимум — щедрый (для
  // повреждений), но финальный лимит решает бэк.
  const captureAndUpload = useCallback(async () => {
    const min = Math.max(1, args.remaining);
    const max = args.category === "selfie" ? 1 : 20;

    let base64: string[] = [];
    if (NativeCamera.isAvailable()) {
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
        return null;
      }
    } else {
      // Браузерный fallback — попросить пользователя выбрать файлы.
      setError(
        "Камера недоступна вне приложения. Откройте AZV Motors на телефоне.",
      );
      return null;
    }

    if (!base64.length) return null;
    const files = NativeCamera.base64ArrayToFiles(
      base64,
      `${args.phase}_${args.category}`,
    );
    return sendFiles(files, false);
  }, [args.category, args.phase, args.photoTitle, args.remaining, sendFiles]);

  // Для перезаписи селфи — передаём overwrite_selfie=true.
  const reshootSelfie = useCallback(async () => {
    if (args.category !== "selfie") return null;
    if (!NativeCamera.isAvailable()) {
      setError("Камера недоступна вне приложения.");
      return null;
    }
    try {
      const base64 = await NativeCamera.captureMultiplePhotos(
        1,
        1,
        "front",
        undefined,
        args.photoTitle,
      );
      const files = NativeCamera.base64ArrayToFiles(
        base64,
        `${args.phase}_${args.category}`,
      );
      return sendFiles(files, true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return null;
    }
  }, [args.category, args.phase, args.photoTitle, sendFiles]);

  // Для браузерного fallback'а — selectFiles из <input>.
  const uploadPicked = useCallback(
    async (picked: File[]) => sendFiles(picked, false),
    [sendFiles],
  );

  return { captureAndUpload, reshootSelfie, uploadPicked, pending, error };
}
