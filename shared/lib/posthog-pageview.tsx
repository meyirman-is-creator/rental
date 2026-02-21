"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import posthog from "posthog-js";

export function PostHogPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const prevUrl = useRef("");

  useEffect(() => {
    if (!pathname) return;

    let url = window.origin + pathname;
    if (searchParams?.toString()) {
      url += "?" + searchParams.toString();
    }

    if (url !== prevUrl.current) {
      posthog.capture("$pageview", { $current_url: url });
      prevUrl.current = url;
    }
  }, [pathname, searchParams]);

  return null;
}
