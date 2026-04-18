"use client";

import { useCallback } from "react";
import { useLogout } from "@/features/auth/logout";

/**
 * Удаление аккаунта: пока API нет — тот же сценарий, что и выход.
 * Позже: вызов DELETE/POST на бэкенд, затем logout.
 */
export function useDeleteAccount() {
  const logout = useLogout();

  return useCallback(() => {
    logout();
  }, [logout]);
}
