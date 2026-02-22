"use client";

import { Suspense } from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import { PostHogPageView } from "./posthog-pageview";
import { AuthProvider } from "./auth-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <Suspense fallback={null}>
        <PostHogPageView />
      </Suspense>
      <AuthProvider>{children}</AuthProvider>
    </Provider>
  );
}
