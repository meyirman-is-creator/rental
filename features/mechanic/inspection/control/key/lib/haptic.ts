"use client";

import type { ManualCommand } from "@/entities/mechanic/inspection/flow";

// Тактильный отклик пульта.
//
// Канала два, и оба вызываются всегда — они не дублируют друг друга,
// потому что отрабатывают разные среды:
//
// 1) **RN-мост** (`window.ReactNativeWebView.postMessage`). Нужен, когда
//    страница открыта в нашем azv-native WebView — это единственный
//    способ получить вибрацию на iOS, у Safari Web Vibration API не
//    реализован. Нативная часть слушает `action: "haptic"` и дёргает
//    `expo-haptics` с подходящим стилем (Light/Medium/Heavy).
//
// 2) **Web Vibration API** (`navigator.vibrate`). Работает на Android
//    Chrome/Firefox/WebView; на iOS Safari вернёт undefined — игнор.
//
// Параллельный вызов безопасен: в RN-обёртке #2 либо проигнорируется
// браузером, либо легонько добавится поверх expo-haptics; в обычном
// мобильном Chrome RN-канал отсутствует, отрабатывает только #2.
type HapticIntensity = "light" | "medium" | "heavy";

export function triggerHaptic(command: ManualCommand): void {
  if (typeof window === "undefined") return;

  const intensity: HapticIntensity =
    command === "close_locks"
      ? "heavy"
      : command === "open_locks"
        ? "medium"
        : /* give_key / take_key */ "light";

  // (1) RN-мост — основной канал, в т.ч. на iOS.
  try {
    window.ReactNativeWebView?.postMessage(
      JSON.stringify({ action: "haptic", data: { intensity } }),
    );
  } catch {
    /* postMessage не должен бросать, но на всякий — игнор. */
  }

  // (2) Web Vibration API — Android-fallback. Паттерны под intensity.
  const vibrate = navigator.vibrate?.bind(navigator);
  if (!vibrate) return;
  const pattern: number | number[] =
    intensity === "heavy" ? [25, 50, 25] : intensity === "medium" ? 30 : 18;
  try {
    vibrate(pattern);
  } catch {
    /* iOS Safari может бросить SecurityError вне user-gesture — игнор. */
  }
}
