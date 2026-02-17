"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack } from "react-icons/md";
import styles from "./page.module.scss";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SEC = 60;

function getDisplayEmail(email: string | null): string {
  if (!email || !email.trim()) return "";
  return email.trim();
}

export default function RegistrationVerifyEmailPage() {
  const t = useTranslations("authRegistrationVerifyEmail");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const searchParams = useSearchParams();
  const displayEmail = getDisplayEmail(searchParams.get("email"));

  const [code, setCode] = useState<string[]>(() => Array(CODE_LENGTH).fill(""));
  const [resendSeconds, setResendSeconds] = useState(RESEND_COOLDOWN_SEC);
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
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!isValid) return;
      const nameParam = searchParams.get("name") ?? "";
      const surnameParam = searchParams.get("surname") ?? "";
      const patronymicParam = searchParams.get("patronymic") ?? "";
      const fullName = [nameParam, surnameParam, patronymicParam].filter(Boolean).join(" ");
      const login = searchParams.get("phone") ?? "";
      const params = new URLSearchParams({
        name: fullName,
        login,
      });
      router.push(`/auth/registration/finish?${params.toString()}`);
    },
    [isValid, router, searchParams]
  );

  const handleResend = useCallback(() => {
    if (!canResend) return;
    setResendSeconds(RESEND_COOLDOWN_SEC);
    // TODO: запрос повторной отправки кода на почту
  }, [canResend]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link
          href={`/auth/registration/verify-sms?${searchParams.toString()}`}
          className={styles.backLink}
          aria-label={tCommon("actions.back")}
        >
          <MdArrowBack size={26} />
        </Link>
      </header>

      <form className={styles.content} onSubmit={handleSubmit}>
        <h1 className={styles.headline}>{t("headline")}</h1>
        <p className={styles.description}>
          {t("descriptionLine1", { email: displayEmail || "example@mail.com" })}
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

        <button
          type="submit"
          className={styles.submitBtn}
          disabled={!isValid}
        >
          {t("submitButton")}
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
