"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "./hooks";
import { fetchMe } from "@/entities/auth/model/authSlice";
import { selectAuthStatus } from "@/entities/auth/model/selectors";
import { getAccessToken, getRefreshToken } from "@/entities/auth/lib/token";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthStatus);
  const didRun = useRef(false);

  useEffect(() => {
    if (didRun.current) return;
    const hasToken = !!getAccessToken() || !!getRefreshToken();
    if (hasToken && status === "idle") {
      didRun.current = true;
      dispatch(fetchMe());
    }
  }, [dispatch, status]);

  return <>{children}</>;
}
