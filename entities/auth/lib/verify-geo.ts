/**
 * Одноразовое чтение геолокации для verify_code (бэк сохраняет в user_devices).
 * При отказе/таймауте — пустой объект, запрос уходит без координат.
 */
export async function tryGetGeoForVerify(
  timeoutMs = 5000,
): Promise<{ latitude?: number; longitude?: number }> {
  if (typeof window === "undefined" || !navigator?.geolocation) {
    return {};
  }
  return new Promise((resolve) => {
    const done = (v: { latitude?: number; longitude?: number }) => {
      clearTimeout(timer);
      resolve(v);
    };
    const timer = setTimeout(() => done({}), timeoutMs);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        done({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      () => done({}),
      {
        enableHighAccuracy: false,
        timeout: timeoutMs,
        maximumAge: 60_000,
      },
    );
  });
}
