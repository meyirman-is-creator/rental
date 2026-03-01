/**
 * Bridge to native camera in React Native WebView / Flutter WebView.
 * Ported from azv-webview/src/shared/utils/flutter-camera.ts.
 *
 * When running inside a WebView (azv-native), sends postMessage to the native
 * side which opens the device camera and returns base64 photo data.
 * When running in a regular browser, isAvailable() returns false and callers
 * should fall back to <input type="file" capture>.
 */

const CAMERA_TIMEOUT = 600_000; // 10 minutes

type Environment = "react-native" | "flutter" | "none";

function getEnvironment(): Environment {
  if (typeof window === "undefined") return "none";
  if (window.ReactNativeWebView) return "react-native";
  if (window.flutter_inappwebview) return "flutter";
  return "none";
}

function sendMessage(action: string, data?: unknown): boolean {
  const env = getEnvironment();
  try {
    if (env === "react-native" && window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ action, data }));
      return true;
    }
    if (env === "flutter" && window.flutter_inappwebview) {
      window.flutter_inappwebview.callHandler(action, data);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function clearCallbacks() {
  if (typeof window === "undefined") return;
  try { delete window.reactNativeCameraResult; } catch { /* noop */ }
  try { delete window.flutterCameraResult; } catch { /* noop */ }
}

type CameraResult = {
  success: boolean;
  data?: string | string[];
  type?: "single" | "multiple";
  count?: number;
  error?: string;
};

type ResultCb = (result: CameraResult) => void;
let pendingCallback: ResultCb | null = null;

function setResultCallback(cb: ResultCb) {
  pendingCallback = cb;
  const env = getEnvironment();
  if (env === "react-native") window.reactNativeCameraResult = cb;
  else if (env === "flutter") window.flutterCameraResult = cb;
}

function cleanup() {
  pendingCallback = null;
  clearCallbacks();
}

export class NativeCamera {
  /** True when running inside a WebView that supports the native camera bridge. */
  static isAvailable(): boolean {
    return getEnvironment() !== "none";
  }

  /** Capture a single photo. Returns base64 string. */
  static capturePhoto(cameraType: "front" | "back" = "back"): Promise<string> {
    if (!this.isAvailable()) throw new Error("Native camera is not available");

    return new Promise((resolve, reject) => {
      clearCallbacks();
      setResultCallback((r) => {
        cleanup();
        if (r.success && typeof r.data === "string") resolve(r.data);
        else reject(new Error(r.error || "Failed to capture photo"));
      });

      if (!sendMessage("capturePhoto", cameraType)) {
        cleanup();
        reject(new Error("Failed to send capturePhoto message"));
        return;
      }

      setTimeout(() => {
        if (pendingCallback) { cleanup(); reject(new Error("Camera timeout")); }
      }, CAMERA_TIMEOUT);
    });
  }

  /**
   * Capture multiple photos with native camera (opens custom CameraScreen with stencil overlay).
   * Use min: 1, max: 1 for single photo to get stencil support.
   */
  static captureMultiplePhotos(
    minPhotos: number,
    maxPhotos: number,
    cameraType: "front" | "back",
    stencil?: unknown,
    photoTitle?: string
  ): Promise<string[]> {
    if (!this.isAvailable()) throw new Error("Native camera is not available");

    return new Promise((resolve, reject) => {
      clearCallbacks();
      setResultCallback((r) => {
        cleanup();
        if (r.success && Array.isArray(r.data)) resolve(r.data);
        else reject(new Error(r.error || "Failed to capture photos"));
      });

      if (
        !sendMessage("captureMultiplePhotos", {
          minPhotos,
          maxPhotos,
          cameraType,
          stencil,
          photoTitle,
        })
      ) {
        cleanup();
        reject(new Error("Failed to send captureMultiplePhotos message"));
        return;
      }

      setTimeout(() => {
        if (pendingCallback) {
          cleanup();
          reject(new Error("Camera timeout"));
        }
      }, CAMERA_TIMEOUT);
    });
  }

  /** Convert array of base64 strings to File objects. */
  static base64ArrayToFiles(
    base64Array: string[],
    filenamePrefix = "photo"
  ): File[] {
    return base64Array.map((base64, i) =>
      this.base64ToFile(base64, `${filenamePrefix}_${i + 1}.jpg`)
    );
  }

  /** Pick a single photo from gallery. Returns base64 string. */
  static pickSinglePhoto(): Promise<string> {
    if (!this.isAvailable()) throw new Error("Native camera is not available");

    return new Promise((resolve, reject) => {
      clearCallbacks();
      setResultCallback((r) => {
        cleanup();
        if (r.success && typeof r.data === "string") resolve(r.data);
        else reject(new Error(r.error || "Failed to pick photo"));
      });

      if (!sendMessage("pickSinglePhoto")) {
        cleanup();
        reject(new Error("Failed to send pickSinglePhoto message"));
        return;
      }

      setTimeout(() => {
        if (pendingCallback) { cleanup(); reject(new Error("Gallery timeout")); }
      }, CAMERA_TIMEOUT);
    });
  }

  /** Convert a base64 string (with or without data-URI prefix) to a File object. */
  static base64ToFile(base64: string, filename = "photo.jpg"): File {
    if (!base64) throw new Error("Empty base64 string");
    const sanitized = base64.trim();
    let mime = "image/jpeg";
    let payload = sanitized;

    const commaIdx = sanitized.indexOf(",");
    if (sanitized.startsWith("data:") && commaIdx !== -1) {
      const m = sanitized.substring(0, commaIdx).match(/data:(.*?);base64/);
      if (m?.[1]) mime = m[1];
      payload = sanitized.substring(commaIdx + 1);
    }
    if (!payload) throw new Error("Base64 payload is empty");

    const bstr = atob(payload);
    const u8 = new Uint8Array(bstr.length);
    for (let i = bstr.length - 1; i >= 0; i--) u8[i] = bstr.charCodeAt(i);

    try {
      return new File([u8], filename, { type: mime });
    } catch {
      const blob = new Blob([u8], { type: mime });
      (blob as Blob & { name?: string; lastModified?: number }).name = filename;
      (blob as Blob & { name?: string; lastModified?: number }).lastModified = Date.now();
      return blob as File;
    }
  }
}
