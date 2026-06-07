"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { sendLoginSms } from "@/entities/auth/session";
import {
  buildE164,
  formatNationalDigits,
  getStoredCountry,
  isValidNationalDigits,
  parseNationalDigits,
  setStoredCountry,
  type Country,
} from "@/shared/lib/phone-country";

export interface DocViewState {
  url: string;
  title: string;
}

export function useLoginForm() {
  const router = useRouter();
  const [country, setCountryState] = useState<Country>(() => getStoredCountry());
  const [digits, setDigits] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [docView, setDocView] = useState<DocViewState | null>(null);

  // Re-resolve from storage on mount (SSR safe initial fallback).
  useEffect(() => {
    setCountryState(getStoredCountry());
  }, []);

  const displayValue = formatNationalDigits(digits, country);
  const isValid = isValidNationalDigits(digits, country);

  const handlePhoneInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = parseNationalDigits(e.target.value, country);
      setDigits(next);
    },
    [country]
  );

  const setCountry = useCallback((c: Country) => {
    setCountryState(c);
    setStoredCountry(c.iso2);
    setDigits((prev) => prev.slice(0, c.maxLength));
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!isValid || loading) return;

      const phone = buildE164(digits, country);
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
    [isValid, loading, digits, country, router]
  );

  const openDoc = useCallback((url: string, title: string) => {
    setDocView({ url, title });
  }, []);

  const closeDoc = useCallback(() => {
    setDocView(null);
  }, []);

  return {
    country,
    setCountry,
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

// Re-exports for backwards-compat with any external imports.
export { formatNationalDigits as formatPhone, parseNationalDigits as parseDigits };
