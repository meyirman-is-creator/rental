"use client";

import { Suspense } from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import { PostHogPageView } from "./posthog-pageview";
import { AuthProvider } from "./auth-provider";
import { ThemeProvider } from "./theme";
import { useSafeAreaFreeze } from "@/shared/hooks/useSafeAreaFreeze";

function SafeAreaFreezer() {
  useSafeAreaFreeze();
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <SafeAreaFreezer />
        <Suspense fallback={null}>
          <PostHogPageView />
        </Suspense>
        <AuthProvider>{children}</AuthProvider>
      </ThemeProvider>
    </Provider>
  );
}
