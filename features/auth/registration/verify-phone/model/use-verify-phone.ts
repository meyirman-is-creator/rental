"use client";

import {
  useState,
  useCallback,
  useRef,
  useEffect,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  verifyCode,
  sendRegistrationSms,
  saveMeCache,
} from "@/entities/auth/session";
import { getMe } from "@/entities/auth/me";
import { getRedirectAfterLogin } from "@/entities/auth/registration";
import { useAppDispatch } from "@/shared/lib/hooks";
import { fetchMe } from "@/entities/auth/session";
import { formatPhoneForDisplay, parsePhoneFromSearch } from "../lib/phone-display";

const CODE_LENGTH = 4;
const RESEND_COOLDOWN_SEC = 300;

export function useVerifyPhone() {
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
        // Не запрашиваем геолокацию на регистрации: бэк принимает
        // verify_code без координат (см. entities/auth/session/api/verify-code.ts:15).
        await verifyCode(phone, codeString);
        dispatch(fetchMe());

        const me = await getMe();
        saveMeCache({
          id: me.id,
          isEmailVerified: me.isEmailVerified,
          isDocumentsUploaded: me.isDocumentsUploaded,
          isInformationsFilled: me.isInformationsFilled,
          isCitizenKz: me.isCitizenKz,
          isContractsSigned: me.isContractsSigned,
          isPhotosUploaded: me.isPhotosUploaded,
          isCertificatesUploaded: me.isCertificatesUploaded,
          email: me.email,
          role: me.role,
          firstName: me.firstName,
          lastName: me.lastName,
          patronymic: me.middleName,
          iin: me.iin,
          passportNumber: me.passportNumber,
          birthDate: me.birthDate,
          documentFrontUrl: me.documentFrontUrl,
          documentBackUrl: me.documentBackUrl,
          selfieUrl: me.selfieUrl,
        });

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
    const phone = searchParams.get("phone") ?? "7" + phoneDigits;
    try {
      await sendRegistrationSms(phone);
      setResendSeconds(RESEND_COOLDOWN_SEC);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [canResend, phoneFromUrl, phoneDigits]);

  return {
    displayPhone,
    code,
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
