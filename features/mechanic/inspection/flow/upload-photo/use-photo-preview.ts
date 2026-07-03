"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Локальный blob-URL последнего успешно отправленного фото. Бэк в
// InspectionState URL не возвращает (только счётчики), поэтому превью
// «вот что вы только что сняли» делаем сами: URL.createObjectURL на
// первый File из последнего пуша, revokeObjectURL при замене и на
// unmount, чтобы не текла память.
export function usePhotoPreview() {
  const [lastPreviewUrl, setLastPreviewUrl] = useState<string | null>(null);
  const lastPreviewRef = useRef<string | null>(null);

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

  return { lastPreviewUrl, setPreview };
}
