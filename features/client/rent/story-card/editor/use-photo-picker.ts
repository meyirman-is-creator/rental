"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { StoryPhoto } from "@/entities/client/rent/story-card";

// Стейт-хук фото-пикера: держит текущее фото, объектURL и ошибку. Сам
// DOM-инпут находится в компоненте (см. useHiddenFileInput) — так React 19
// не ругается на передачу ref через props, а хук остаётся чистым от JSX.

export interface PhotoPickerApi {
  photo: StoryPhoto | null;
  pending: boolean;
  error: string | null;
  /** Убрать текущее фото. */
  reset: () => void;
  /** Прокинуть выбранный юзером File в стейт. */
  handleFile: (file: File) => Promise<void>;
}

function measureImage(url: string): Promise<{ w: number; h: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => reject(new Error("Не удалось прочитать изображение"));
    img.src = url;
  });
}

export function usePhotoPicker(): PhotoPickerApi {
  const [photo, setPhoto] = useState<StoryPhoto | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (currentUrlRef.current) {
        URL.revokeObjectURL(currentUrlRef.current);
        currentUrlRef.current = null;
      }
    };
  }, []);

  const reset = useCallback(() => {
    if (currentUrlRef.current) {
      URL.revokeObjectURL(currentUrlRef.current);
      currentUrlRef.current = null;
    }
    setPhoto(null);
    setError(null);
  }, []);

  const handleFile = useCallback(async (file: File) => {
    setPending(true);
    setError(null);
    const nextUrl = URL.createObjectURL(file);
    try {
      const { w, h } = await measureImage(nextUrl);
      // Освобождаем прошлый только после успешной замены — если новое
      // фото не прочиталось, старое остаётся видимым.
      if (currentUrlRef.current) URL.revokeObjectURL(currentUrlRef.current);
      currentUrlRef.current = nextUrl;
      setPhoto({ objectUrl: nextUrl, naturalWidth: w, naturalHeight: h });
    } catch (err) {
      URL.revokeObjectURL(nextUrl);
      setError(err instanceof Error ? err.message : "Ошибка чтения фото");
    } finally {
      setPending(false);
    }
  }, []);

  return { photo, pending, error, reset, handleFile };
}
