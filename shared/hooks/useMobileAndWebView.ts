"use client";

import { useEffect, useState } from "react";
import { MOBILE_BREAKPOINT, MOBILE_USER_AGENT, WEBVIEW_USER_AGENT } from "@/shared/constants/device";

export function useMobileAndWebView() {
  const [isMobile, setIsMobile] = useState(false);
  const [isWebView, setIsWebView] = useState(false);

  useEffect(() => {
    const check = () => {
      if (typeof window === "undefined") return;
      const isMobileDevice = MOBILE_USER_AGENT.test(navigator.userAgent);
      const isSmallScreen = window.innerWidth <= MOBILE_BREAKPOINT;
      setIsMobile(isMobileDevice || isSmallScreen);

      const inWebView =
        !!window.ReactNativeWebView ||
        !!window.flutter_inappwebview ||
        !!window.webkit?.messageHandlers ||
        WEBVIEW_USER_AGENT.test(navigator.userAgent);
      setIsWebView(inWebView);
    };

    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return { isMobile, isWebView };
}
