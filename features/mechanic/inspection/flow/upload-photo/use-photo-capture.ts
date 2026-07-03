"use client";

import { useCallback, useState } from "react";
import { NativeCamera } from "@/shared/utils/native-camera";
import { MECHANIC_SELFIE_STENCIL } from "@/shared/constants/camera-stencils";
import type { StencilConfig } from "@/shared/types/stencil";
import type {
  PhotoCategory,
  PhotoPhase,
} from "@/entities/mechanic/inspection/flow";

type CameraType = "front" | "back";

const CAMERA_BY_CATEGORY: Record<PhotoCategory, CameraType> = {
  selfie: "front",
  exterior: "back",
  interior: "back",
  damage_exterior: "back",
  damage_interior: "back",
};

// Категории «фото объекта» (кузов/салон) идут без рамки — там нужна
// только подпись с заголовком окна. Селфи — овал лица.
function stencilFor(category: PhotoCategory): StencilConfig | undefined {
  if (category === "selfie") return MECHANIC_SELFIE_STENCIL;
  return undefined;
}

export type CaptureResult =
  | { kind: "done"; files: File[] }
  | { kind: "fallback" }
  | { kind: "empty" };

// Только этап камеры: активирует стенсил, зовёт native bridge,
// конвертит base64 → File[]. НЕ трогает бэкенд. Возвращает результат
// в трёх состояниях: done (файлы получены), fallback (native
// недоступен/упал — вызывающему нужен <input type=file>), empty
// (пользователь ничего не снял).
export function usePhotoCapture(args: {
  phase: PhotoPhase;
  category: PhotoCategory;
  photoTitle?: string;
}) {
  // Текущий стенсил рендерится PhotoStep'ом поверх WebView пока ждём
  // ответ от native bridge. Копируем UX webview-проекта: 120 мс на
  // «увидеть 100%», потом снять оверлей.
  const [activeStencil, setActiveStencil] = useState<StencilConfig | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  const clearStencilSoon = useCallback(() => {
    setTimeout(() => setActiveStencil(null), 120);
  }, []);

  const capture = useCallback(
    async (opts?: { minCount?: number; maxCount?: number }): Promise<CaptureResult> => {
      const min = opts?.minCount ?? 1;
      const max = opts?.maxCount ?? (args.category === "selfie" ? 1 : 20);
      const stencil = stencilFor(args.category);
      const prefix = `${args.phase}_${args.category}`;

      if (!NativeCamera.isAvailable()) {
        return { kind: "fallback" };
      }

      setActiveStencil(stencil ?? null);
      let base64: string[] = [];
      try {
        base64 = await NativeCamera.captureMultiplePhotos(
          min,
          max,
          CAMERA_BY_CATEGORY[args.category],
          stencil,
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
    [args.category, args.phase, args.photoTitle, clearStencilSoon],
  );

  return { capture, activeStencil, error, setError };
}
