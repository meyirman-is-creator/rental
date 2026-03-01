export {};

declare global {
  interface Window {
    ReactNativeWebView?: unknown;
    webkit?: {
      messageHandlers?: unknown;
    };
  }
}
