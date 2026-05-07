"use client";

import { useLayoutEffect } from "react";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import type { MechanicAppHeaderConfig } from "@/shared/lib/mechanic-app-header";

export function useMechanicHeaderTitle(
  title: React.ReactNode | null,
  extra?: Partial<MechanicAppHeaderConfig>,
) {
  const { setHeader } = useMechanicAppHeader();

  useLayoutEffect(() => {
    setHeader({ title, left: extra?.left ?? null, right: extra?.right ?? null });
    return () =>
      setHeader({ title: null, left: null, right: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title]);
}
