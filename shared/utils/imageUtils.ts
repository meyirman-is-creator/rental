/**
 * Утилиты для работы с URL изображений
 */

/**
 * Проверить, является ли URL ссылкой на PDF (для открытия в новой вкладке вместо отображения в img)
 */
export const isPdfUrl = (url: string | null | undefined): boolean => {
  if (!url) return false;
  const u = url.toLowerCase();
  return u.endsWith(".pdf") || u.includes(".pdf?");
};

/**
 * Получить базовый URL API (без завершающего слэша, чтобы избежать // при склейке)
 */
const getApiBaseUrl = (): string => {
  const url =
    process.env.NEXT_PUBLIC_MINIO_API || "https://msmain.azvmotors.kz";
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

  // Если это уже полный URL (начинается с http:// или https://), возвращаем как есть
  if (photoPath.startsWith("http://") || photoPath.startsWith("https://")) {
    return photoPath;
  }

  // Если это относительный путь (начинается с /uploads), добавляем базовый URL
  if (photoPath.startsWith("/uploads")) {
    const baseUrl = getApiBaseUrl();
    return `${baseUrl}${photoPath}`;
  }

  // Если путь без начального слэша, добавляем его
  if (photoPath.startsWith("uploads")) {
    const baseUrl = getApiBaseUrl();
    return `${baseUrl}/${photoPath}`;
  }

  // В остальных случаях возвращаем как есть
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

  return photos
    .map(getImageUrl)
    .filter((url): url is string => url !== null);
};

/**
 * Нормализовать URL фотографии для отправки на сервер
 * Убирает полный URL, оставляет только относительный путь
 *
 * Обрабатывает форматы:
 * - "/uploads/cars/..." -> "/uploads/cars/..."
 * - "https://msmain.azvmotors.kz/uploads/cars/..." -> "/uploads/cars/..."
 * - "http://api.azvmotors.kz/uploads/cars/..." -> "/uploads/cars/..."
 * - "uploads/cars/..." -> "/uploads/cars/..."
 */
export const normalizePhotoUrlForServer = (url: string): string => {
  if (!url) return url;

  // Если это полный URL (http:// или https://), извлекаем относительный путь
  if (url.startsWith("http://") || url.startsWith("https://")) {
    // Ищем /uploads в URL (может быть на любом домене)
    const uploadsIndex = url.indexOf("/uploads");
    if (uploadsIndex !== -1) {
      // Извлекаем путь начиная с /uploads
      const relativePath = url.substring(uploadsIndex);
      return relativePath;
    }

    // Если не нашли /uploads, но есть другой путь, попробуем извлечь путь после домена
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      // Если путь начинается с /uploads, возвращаем его
      if (pathname.startsWith("/uploads")) {
        return pathname;
      }
    } catch (e) {
      // Если не удалось распарсить URL, возвращаем как есть
      console.warn("[normalizePhotoUrlForServer] Failed to parse URL:", url, e);
    }

    // Если не удалось извлечь относительный путь, возвращаем как есть
    return url;
  }

  // Если это относительный путь начинающийся с /uploads, возвращаем как есть
  if (url.startsWith("/uploads")) {
    return url;
  }

  // Если путь начинается с uploads без начального слэша, добавляем его
  if (url.startsWith("uploads")) {
    return `/${url}`;
  }

  // В остальных случаях возвращаем как есть
  return url;
};
