"use client";

import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { fetchMe, selectAuthStatus, selectUser } from "@/entities/auth/session";
import { getMyApplication } from "@/entities/auth/me";
import type { Application } from "@/entities/auth/me";

export function useProfileData() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const status = useAppSelector(selectAuthStatus);
  const [application, setApplication] = useState<Application | null>(null);
  const [applicationLoading, setApplicationLoading] = useState(true);

  useEffect(() => {
    if (!user && status !== "loading") {
      dispatch(fetchMe());
    }
  }, [user, status, dispatch]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const app = await getMyApplication();
        if (!cancelled) setApplication(app);
      } catch {
        if (!cancelled) setApplication(null);
      } finally {
        if (!cancelled) setApplicationLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { user, status, application, applicationLoading };
}
