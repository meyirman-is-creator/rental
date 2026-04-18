"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { sendLoginSms } from "@/entities/auth/session";

const DIGITS_ONLY = /^\d*$/;

export function formatPhone(digits: string): string {
  const d = digits.slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  if (d.length <= 8) {
    return `(${d.slice(0, 3)}) ${d.slice(3, 6)} - ${d.slice(6)}`;
  }
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)} - ${d.slice(6, 8)} - ${d.slice(8)}`;
}

export function parseDigits(value: string): string {
  let d = value.replace(/\D/g, "");
  if (d.length === 11 && (d[0] === "8" || d[0] === "7")) d = d.slice(1);
  return d.slice(0, 10);
}

export interface DocViewState {
  url: string;
  title: string;
}

export function useLoginForm() {
  const router = useRouter();
  const [digits, setDigits] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [docView, setDocView] = useState<DocViewState | null>(null);

  const displayValue = formatPhone(digits);
  const isValid = digits.length === 10;

  const handlePhoneInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      const next = parseDigits(raw);
      if (raw === "" || DIGITS_ONLY.test(raw.replace(/\D/g, ""))) {
        setDigits(next);
      }
    },
    []
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!isValid || loading) return;

      const phone = "7" + digits;
      setLoading(true);
      setError(null);

      try {
        await sendLoginSms(phone);
        router.push(`/auth/login/verify-sms?phone=${encodeURIComponent(phone)}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    [isValid, loading, digits, router]
  );

  const openDoc = useCallback((url: string, title: string) => {
    setDocView({ url, title });
  }, []);

  const closeDoc = useCallback(() => {
    setDocView(null);
  }, []);

  return {
    displayValue,
    isValid,
    loading,
    error,
    docView,
    handlePhoneInputChange,
    handleSubmit,
    openDoc,
    closeDoc,
  };
}
