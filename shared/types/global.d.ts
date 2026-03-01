export {};

interface NativeCameraResult {
  success: boolean;
  data?: string | string[];
  type?: "single" | "multiple";
  count?: number;
  error?: string;
}

declare global {
  interface Window {
    ReactNativeWebView?: {
      postMessage: (message: string) => void;
    };
    webkit?: {
      messageHandlers?: unknown;
    };
    flutter_inappwebview?: {
      callHandler: (name: string, ...args: unknown[]) => void;
    };
    reactNativeCameraResult?: (result: NativeCameraResult) => void;
    flutterCameraResult?: (result: NativeCameraResult) => void;
  }
}
