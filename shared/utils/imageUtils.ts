/**
 * Утилиты для работы с URL изображений
 */

/**
 * Получить базовый URL API
 */
const getApiBaseUrl = (): string => {
  if (typeof window === "undefined") {
    return process.env.NEXT_PUBLIC_MINIO_API || "https://msmain.azvmotors.kz";
  }
  const url = process.env.NEXT_PUBLIC_MINIO_API || "https://msmain.azvmotors.kz";
  return url.endsWith("/") ? url.slice(0, -1) : url;
};

/**
 * Преобразовать относительный путь фотографии в полный URL
 * Если уже полный URL, возвращает как есть
 * Если относительный путь (начинается с /uploads), добавляет базовый URL API
 */
export const getImageUrl = (photoPath: string | null | undefined): string | null => {
  if (!photoPath) {
    return null;
  }

  if (photoPath.startsWith("http://") || photoPath.startsWith("https://")) {
    return photoPath;
  }

  if (photoPath.startsWith("/uploads")) {
    const baseUrl = getApiBaseUrl();
    return `${baseUrl}${photoPath}`;
  }

  if (photoPath.startsWith("uploads")) {
    const baseUrl = getApiBaseUrl();
    return `${baseUrl}/${photoPath}`;
  }

  return photoPath;
};

/**
 * Преобразовать массив путей фотографий в полные URL
 */
export const getImageUrls = (
  photos: (string | null | undefined)[] | null | undefined
): string[] => {
  if (!photos || !Array.isArray(photos)) {
    return [];
  }
  return photos.map(getImageUrl).filter((url): url is string => url !== null);
};

/**
 * Нормализовать URL фотографии для отправки на сервер
 * Убирает полный URL, оставляет только относительный путь
 */
export const normalizePhotoUrlForServer = (url: string): string => {
  if (!url) return url;

  if (url.startsWith("http://") || url.startsWith("https://")) {
    const uploadsIndex = url.indexOf("/uploads");
    if (uploadsIndex !== -1) {
      return url.substring(uploadsIndex);
    }
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      if (pathname.startsWith("/uploads")) {
        return pathname;
      }
    } catch (e) {
      console.warn("[normalizePhotoUrlForServer] Failed to parse URL:", url, e);
    }
    return url;
  }

  if (url.startsWith("/uploads")) {
    return url;
  }

  if (url.startsWith("uploads")) {
    return `/${url}`;
  }

  return url;
};
