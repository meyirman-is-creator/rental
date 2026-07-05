// Гарантированно выводит юзера за пределы WebView в системный браузер
// (Chrome / Safari). Стратегия — как в azv-webview:
//
//   • Android: intent://... URL — Android сам поднимает системный
//     браузер, WebView сюда не возвращается. Работает без native-кода.
//   • iOS WebView: native bridge через ReactNativeWebView.postMessage
//     ({action:"openExternalUrl"}) — RN сторона зовёт Linking.openURL.
//     Без native-обработчика WKWebView не отпустит юзера в Safari.
//     Дополнительно дёргаем window.open(_blank) — если webview
//     настроен с setSupportMultipleWindows, native перехватит.
//   • Обычный браузер: window.open(_blank) + fallback location.href.

export function isReactNativeWebView(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.ReactNativeWebView);
}

export function openExternalUrl(url: string): void {
  if (typeof window === "undefined") return;

  const ua =
    typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPad|iPhone|iPod/i.test(ua);

  // Android: intent:// — самый надёжный фронт-only способ выйти в Chrome.
  if (isAndroid) {
    try {
      const u = new URL(url);
      const scheme = (u.protocol || "https:").replace(":", "");
      const intentUrl =
        `intent://${u.host}${u.pathname}${u.search}${u.hash}` +
        `#Intent;scheme=${scheme};` +
        `action=android.intent.action.VIEW;` +
        `category=android.intent.category.BROWSABLE;` +
        `S.browser_fallback_url=${encodeURIComponent(url)};end`;
      window.location.href = intentUrl;
      return;
    } catch (e) {
      console.error("[openExternalUrl] intent build failed:", e);
      // fall through to window.open
    }
  }

  // iOS WebView: только через native bridge.
  if (isIOS && isReactNativeWebView()) {
    try {
      const message = JSON.stringify({
        action: "openExternalUrl",
        data: { url },
      });
      window.ReactNativeWebView!.postMessage(message);
    } catch (error) {
      console.error("[openExternalUrl] postMessage failed:", error);
    }
    // Дополнительный сигнал webview c setSupportMultipleWindows:true.
    try {
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      /* ignore */
    }
    return;
  }

  // Обычный браузер / прочие платформы.
  try {
    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (opened) return;
  } catch {
    /* ignore */
  }
  window.location.href = url;
}
