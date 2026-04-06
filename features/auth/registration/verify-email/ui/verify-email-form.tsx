"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack } from "react-icons/md";
import { verifyEmailChange, resendEmailCode, getMe, saveMeCache, getRedirectAfterLogin } from "@/entities/auth";
import { AuthSupportWithSheet } from "@/features/shared/support";
import styles from "./verify-email-form.module.scss";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SEC = 60;

function getDisplayEmail(email: string | null): string {
  if (!email || !email.trim()) return "";
  return email.trim();
}

export function VerifyEmailForm() {
  const t = useTranslations("authRegistrationVerifyEmail");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromClient = searchParams.get("from") === "client";
  const emailFromParams = getDisplayEmail(searchParams.get("email")) || null;

  const [emailToVerify, setEmailToVerify] = useState<string | null>(emailFromParams);
  const [emailStep, setEmailStep] = useState<"email" | "code">(emailFromParams ? "code" : "email");
  const [code, setCode] = useState<string[]>(() => Array(CODE_LENGTH).fill(""));
  const [resendSeconds, setResendSeconds] = useState(RESEND_COOLDOWN_SEC);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMe, setLoadingMe] = useState(!emailFromParams && fromClient);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const hasFetchedMe = useRef(false);

  const displayEmail = getDisplayEmail(emailToVerify) || emailFromParams || "";

  useEffect(() => {
    if (!emailFromParams && fromClient && !hasFetchedMe.current) {
      hasFetchedMe.current = true;
      setEmailStep("email");
      setLoadingMe(false);
    } else if (emailFromParams || !fromClient) {
      setLoadingMe(false);
    }
  }, [emailFromParams, fromClient]);

  useEffect(() => {
    if (emailStep === "email" && !loadingMe) {
      const url = fromClient
        ? "/auth/registration/set-email?from=client"
        : `/auth/registration/set-email?${searchParams.toString()}`;
      router.replace(url);
    }
  }, [emailStep, loadingMe, fromClient, searchParams, router]);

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

      const email = emailToVerify ?? searchParams.get("email") ?? "";
      if (!email) return;
      setLoading(true);
      setError(null);

      try {
        await verifyEmailChange(codeString, email);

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

        if (fromClient) {
          router.push("/client/map");
          return;
        }
        const redirectUrl = getRedirectAfterLogin(me);
        router.push(redirectUrl);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    [isValid, loading, codeString, emailToVerify, fromClient, router, searchParams]
  );

  const handleResend = useCallback(async () => {
    if (!canResend) return;
    try {
      await resendEmailCode();
      setResendSeconds(RESEND_COOLDOWN_SEC);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [canResend]);

  const backHref = fromClient ? "/client/map" : `/auth/registration/verify-sms?${searchParams.toString()}`;

  const changeEmailParams = fromClient
    ? new URLSearchParams({ from: "client" })
    : new URLSearchParams(searchParams.toString());
  if (displayEmail) changeEmailParams.set("email", displayEmail);
  const changeEmailHref = `/auth/registration/verify-email/change-email?${changeEmailParams.toString()}`;

  if (loadingMe) {
    return (
      <div className={styles.container}>
        <header className={styles.header}>
          <Link href={backHref} className={styles.backLink} aria-label={tCommon("actions.back")}>
            <MdArrowBack size={26} />
          </Link>
          <AuthSupportWithSheet />
        </header>
        <div className={styles.content}>
          <p className={styles.description}>...</p>
        </div>
      </div>
    );
  }

  if (emailStep === "email") {
    return (
      <div className={styles.container}>
        <header className={styles.header}>
          <Link href={backHref} className={styles.backLink} aria-label={tCommon("actions.back")}>
            <MdArrowBack size={26} />
          </Link>
          <AuthSupportWithSheet />
        </header>
        <div className={styles.content}>
          <p className={styles.description}>...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link
          href={backHref}
          className={styles.backLink}
          aria-label={tCommon("actions.back")}
        >
          <MdArrowBack size={26} />
        </Link>
        <AuthSupportWithSheet />
      </header>

      <form className={styles.content} onSubmit={handleSubmit}>
        <h1 className={styles.headline}>{t("headline")}</h1>
        <p className={styles.description}>
          {t("descriptionLine1", { email: displayEmail || "example@mail.com" })}
          <br />
          {t("descriptionLine2")}
          <br />
          {t("checkSpam")}
        </p>

        <p className={styles.changeEmailWrap}>
          <Link href={changeEmailHref} className={styles.changeEmailLink}>
            {t("changeEmailLink")}
          </Link>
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
