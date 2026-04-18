"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { clearTokens, clearUser } from "@/entities/auth/session";
import { useAppDispatch } from "@/shared/lib/hooks";

/** Выход: очистка токенов, Redux, переход на /auth. */
export function useLogout() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  return useCallback(() => {
    clearTokens();
    dispatch(clearUser());
    router.push("/auth");
  }, [dispatch, router]);
}
