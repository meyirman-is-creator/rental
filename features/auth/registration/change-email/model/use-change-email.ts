"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { changeEmail } from "@/entities/auth/me";

export interface DocViewState {
  url: string;
  title: string;
}

export function useChangeEmail() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromClient = searchParams.get("from") === "client";
  const emailFromUrl = searchParams.get("email")?.trim() ?? "";

  const [email, setEmail] = useState(emailFromUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [docView, setDocView] = useState<DocViewState | null>(null);

  useEffect(() => {
    setEmail(emailFromUrl);
  }, [emailFromUrl]);

  useEffect(() => {
    if (emailFromUrl) return;
    const setEmailUrl = fromClient
      ? "/auth/registration/set-email?from=client"
      : `/auth/registration/set-email?${searchParams.toString()}`;
    router.replace(setEmailUrl);
  }, [emailFromUrl, fromClient, searchParams, router]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = email.trim();
      if (!trimmed || loading) return;

      setLoading(true);
      setError(null);

      try {
        await changeEmail(trimmed);
        const params = new URLSearchParams({ email: trimmed });
        if (fromClient) params.set("from", "client");
        router.push(`/auth/registration/verify-email?${params.toString()}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    [email, loading, fromClient, router]
  );

  const openDoc = useCallback((url: string, title: string) => {
    setDocView({ url, title });
  }, []);

  const closeDoc = useCallback(() => {
    setDocView(null);
  }, []);

  const backHref = fromClient
    ? "/client/vehicles/list"
    : `/auth/registration/verify-sms?${searchParams.toString()}`;

  return {
    email,
    setEmail,
    loading,
    error,
    docView,
    emailFromUrl,
    fromClient,
    backHref,
    handleSubmit,
    openDoc,
    closeDoc,
  };
}
