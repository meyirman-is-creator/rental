"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack } from "react-icons/md";
import { verifyCode, sendCode, changeEmail, getMe, saveMeCache } from "@/entities/auth";
import { useAppDispatch } from "@/shared/lib/hooks";
import { fetchMe } from "@/entities/auth/model/authSlice";
import styles from "./page.module.scss";

const CODE_LENGTH = 4;
const RESEND_COOLDOWN_SEC = 300;

function formatPhoneForDisplay(digits: string): string {
  if (digits.length < 3) return digits;
  if (digits.length < 6) return `+7 (${digits.slice(0, 3)}) ${digits.slice(3)}`;
  if (digits.length < 8)
    return `+7 (${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6)}`;
  return `+7 (${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`;
}

function parsePhoneFromSearch(phone: string | null): string {
  if (!phone) return "";
  const d = phone.replace(/\D/g, "");
  if (d.length === 11 && (d[0] === "8" || d[0] === "7")) return d.slice(1);
  return d.slice(0, 10);
}

export default function RegistrationVerifySmsPage() {
  const t = useTranslations("authRegistrationVerify");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const phoneDigits = parsePhoneFromSearch(searchParams.get("phone"));
  const displayPhone = formatPhoneForDisplay(phoneDigits);

  const [code, setCode] = useState<string[]>(() => Array(CODE_LENGTH).fill(""));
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
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, CODE_LENGTH);
    if (!pasted) return;
    setCode((prev) => {
      const next = [...prev];
      pasted.split("").forEach((char, i) => (next[i] = char));
      return next;
    });
    const focusIndex = Math.min(pasted.length, CODE_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!isValid || loading) return;

      const phone = searchParams.get("phone") ?? "7" + phoneDigits;
      setLoading(true);
      setError(null);

      try {
        await verifyCode(phone, codeString);
        dispatch(fetchMe());

        const email = searchParams.get("email");
        if (email) {
          await changeEmail(email);
        }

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
          driverLicenseExpiry: me.driversLicenseExpiry,
          documentFrontUrl: me.documentFrontUrl,
          documentBackUrl: me.documentBackUrl,
          selfieUrl: me.selfieUrl,
        });

        const params = new URLSearchParams(searchParams.toString());
        router.push(`/auth/registration/verify-email?${params.toString()}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    [isValid, loading, codeString, searchParams, phoneDigits, router]
  );

  const handleResend = useCallback(async () => {
    if (!canResend) return;
    const phone = searchParams.get("phone") ?? "7" + phoneDigits;
    try {
      await sendCode(phone);
      setResendSeconds(RESEND_COOLDOWN_SEC);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [canResend, searchParams, phoneDigits]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link
          href="/auth/registration"
          className={styles.backLink}
          aria-label={tCommon("actions.back")}
        >
          <MdArrowBack size={26} />
        </Link>
      </header>

      <form className={styles.content} onSubmit={handleSubmit}>
        <h1 className={styles.headline}>{t("headline")}</h1>
        <p className={styles.description}>
          {t("descriptionLine1", { phoneNumber: displayPhone || "+7 (771) 465 25 16" })}
          <br />
          {t("descriptionLine2")}
        </p>

        <div className={styles.codeRow} onPaste={handlePaste}>
          {code.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="tel"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={1}
              className={styles.codeInput}
              value={digit}
              onChange={(e) => setDigit(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              aria-label={t("headline")}
            />
          ))}
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <button
          type="submit"
          className={styles.submitBtn}
          disabled={!isValid || loading}
        >
          {loading ? "..." : t("submitButton")}
        </button>

        <p className={styles.resend}>
          {canResend ? (
            <button
              type="button"
              className={styles.resendBtn}
              onClick={handleResend}
            >
              {t("resendReady")}
            </button>
          ) : (
            t.rich("resendPrompt", {
              count: resendSeconds,
              seconds: (chunks) => (
                <span className={styles.resendSeconds}>{chunks}</span>
              ),
            })
          )}
        </p>
      </form>
    </div>
  );
}
