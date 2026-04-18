"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { sendRegistrationSms } from "@/entities/auth/session";
import { formatPhone, parseDigits } from "../lib/phone-format";

const DIGITS_ONLY = /^\d*$/;

export interface DocViewState {
  url: string;
  title: string;
}

export function useEnterPhone() {
  const router = useRouter();
  const [digits, setDigits] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [docView, setDocView] = useState<DocViewState | null>(null);

  const displayPhone = formatPhone(digits);
  const isPhoneValid = digits.length === 10;
  const isNameValid = firstName.trim().length > 0 && lastName.trim().length > 0;
  const isValid = isPhoneValid && isNameValid;

  const handlePhoneChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const next = parseDigits(raw);
    if (raw === "" || DIGITS_ONLY.test(raw.replace(/\D/g, ""))) {
      setDigits(next);
    }
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!isValid || loading) return;

      const phone = "7" + digits;
      setLoading(true);
      setError(null);

      try {
        await sendRegistrationSms(phone, {
          firstName: firstName.trim() || undefined,
          lastName: lastName.trim() || undefined,
        });
        router.push(`/auth/registration/verify-sms?phone=${encodeURIComponent(phone)}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    [isValid, loading, digits, firstName, lastName, router]
  );

  const openDoc = useCallback((url: string, title: string) => {
    setDocView({ url, title });
  }, []);

  const closeDoc = useCallback(() => {
    setDocView(null);
  }, []);

  return {
    firstName,
    setFirstName,
    lastName,
    setLastName,
    displayPhone,
    isValid,
    loading,
    error,
    docView,
    handlePhoneChange,
    handleSubmit,
    openDoc,
    closeDoc,
  };
}
