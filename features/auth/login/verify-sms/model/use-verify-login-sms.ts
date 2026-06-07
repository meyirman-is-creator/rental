"use client";

import {
  useState,
  useCallback,
  useRef,
  useEffect,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { verifyCode, sendLoginSms } from "@/entities/auth/session";
import { getMe, getMyApplication } from "@/entities/auth/me";
import { getRedirectAfterLogin } from "@/entities/auth/registration";
import { useAppDispatch } from "@/shared/lib/hooks";
import { fetchMe } from "@/entities/auth/session";
import { tryGetGeoForVerify } from "@/entities/auth/session";
import { formatE164ForDisplay } from "@/shared/lib/phone-country";

const CODE_LENGTH = 4;
const RESEND_COOLDOWN_SEC = 300;

export function formatPhoneForDisplay(rawOrDigits: string): string {
  if (!rawOrDigits) return "";
  return formatE164ForDisplay(rawOrDigits);
}

export function parsePhoneFromSearch(phone: string | null): string {
  if (!phone) return "";
  return phone.replace(/^\+/, "").replace(/\D/g, "");
}

export function useVerifyLoginSms() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const phoneFromUrl = searchParams.get("phone");
  const phoneDigits = parsePhoneFromSearch(phoneFromUrl);
  const displayPhone = formatPhoneForDisplay(phoneDigits);

  const [code, setCode] = useState<string[]>(() =>
    Array(CODE_LENGTH).fill("")
  );
  const [resendSeconds, setResendSeconds] = useState(RESEND_COOLDOWN_SEC);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const codeString = code.join("");
  const isValid = codeString.length === CODE_LENGTH;
  const canResend = resendSeconds <= 0;

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const id = setInterval(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [resendSeconds]);

  const setDigit = useCallback((index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    setCode((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }, []);

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace" && !code[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
        setDigit(index - 1, "");
      }
    },
    [code, setDigit]
  );

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, CODE_LENGTH);
    if (!pasted) return;
    setCode((prev) => {
      const next = [...prev];
      pasted.split("").forEach((char, i) => {
        next[i] = char;
      });
      return next;
    });
    const focusIndex = Math.min(pasted.length, CODE_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!isValid || loading) return;

      const phone = phoneFromUrl ?? phoneDigits;
      setLoading(true);
      setError(null);

      try {
        const geo = await tryGetGeoForVerify();
        await verifyCode(phone, codeString, geo);
        const [me] = await Promise.all([
          getMe(),
          dispatch(fetchMe()).unwrap(),
          getMyApplication().catch(() => null),
        ]);
        const redirectUrl = getRedirectAfterLogin(me);
        router.push(redirectUrl);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    [isValid, loading, codeString, phoneFromUrl, phoneDigits, router, dispatch]
  );

  const handleResend = useCallback(async () => {
    if (!canResend) return;
    const phone = phoneFromUrl ?? phoneDigits;
    try {
      await sendLoginSms(phone);
      setResendSeconds(RESEND_COOLDOWN_SEC);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [canResend, phoneFromUrl, phoneDigits]);

  return {
    phoneDigits,
    displayPhone,
    code,
    codeLength: CODE_LENGTH,
    inputRefs,
    setDigit,
    handleKeyDown,
    handlePaste,
    handleSubmit,
    handleResend,
    resendSeconds,
    canResend,
    loading,
    error,
    isValid,
  };
}
