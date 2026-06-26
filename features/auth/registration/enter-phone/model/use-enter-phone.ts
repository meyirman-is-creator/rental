"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { sendRegistrationSms } from "@/entities/auth/session";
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

export function useEnterPhone() {
  const router = useRouter();
  const [country, setCountryState] = useState<Country>(() => getStoredCountry());
  const [digits, setDigits] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [docView, setDocView] = useState<DocViewState | null>(null);

  useEffect(() => {
    setCountryState(getStoredCountry());
  }, []);

  const displayPhone = formatNationalDigits(digits, country);
  const isPhoneValid = isValidNationalDigits(digits, country);
  const isNameValid = firstName.trim().length > 0 && lastName.trim().length > 0;
  const isValid = isPhoneValid && isNameValid;

  const handlePhoneChange = useCallback(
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
        await sendRegistrationSms(phone, {
          firstName: firstName.trim() || undefined,
          lastName: lastName.trim() || undefined,
          promoCode: promoCode.trim() || undefined,
        });
        router.push(
          `/auth/registration/verify-sms?phone=${encodeURIComponent(phone)}`
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    [isValid, loading, digits, country, firstName, lastName, promoCode, router]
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
    firstName,
    setFirstName,
    lastName,
    setLastName,
    promoCode,
    setPromoCode,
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
