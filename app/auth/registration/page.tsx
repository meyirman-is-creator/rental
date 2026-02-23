"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack } from "react-icons/md";
import { AuthRegistrationDocViewer } from "@/features/auth/auth-registration-page";
import { sendCode } from "@/entities/auth";
import styles from "./page.module.scss";

const COUNTRY_CODE = "+7";
const DIGITS_ONLY = /^\d*$/;

function formatPhone(digits: string): string {
  const d = digits.slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  if (d.length <= 8) return `(${d.slice(0, 3)}) ${d.slice(3, 6)} - ${d.slice(6)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)} - ${d.slice(6, 8)} - ${d.slice(8)}`;
}

function parseDigits(value: string): string {
  let d = value.replace(/\D/g, "");
  if (d.length === 11 && (d[0] === "8" || d[0] === "7")) d = d.slice(1);
  return d.slice(0, 10);
}

export default function AuthRegistrationPage() {
  const t = useTranslations("authRegistration");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [digits, setDigits] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [docView, setDocView] = useState<{ url: string; title: string } | null>(null);

  const displayPhone = formatPhone(digits);
  const isPhoneValid = digits.length === 10;
  const isNameValid = firstName.trim().length > 0 && lastName.trim().length > 0;
  const isValid = isPhoneValid && isNameValid;

  const handlePhoneChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const next = parseDigits(raw);
    if (raw === "" || DIGITS_ONLY.test(raw.replace(/\D/g, ""))) setDigits(next);
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!isValid || loading) return;

      const phone = "7" + digits;
      setLoading(true);
      setError(null);

      try {
        await sendCode(phone, {
          firstName: firstName.trim() || undefined,
          lastName: lastName.trim() || undefined,
          middleName: middleName.trim() || undefined,
        });
        router.push(`/auth/registration/verify-sms?phone=${encodeURIComponent(phone)}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    [isValid, loading, digits, firstName, lastName, middleName, router]
  );

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link
          href="/auth"
          className={styles.backLink}
          aria-label={tCommon("actions.back")}
        >
          <MdArrowBack size={26} />
        </Link>
      </header>

      <form className={styles.content} onSubmit={handleSubmit}>
        <h1 className={styles.headline}>{t("headline")}</h1>
        <p className={styles.subheadline}>{t("subheadline")}</p>

        <input
          type="text"
          autoComplete="given-name"
          className={styles.textInput}
          placeholder={t("namePlaceholder")}
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          aria-label={t("namePlaceholder")}
        />
        <input
          type="text"
          autoComplete="family-name"
          className={styles.textInput}
          placeholder={t("surnamePlaceholder")}
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          aria-label={t("surnamePlaceholder")}
        />
        <input
          type="text"
          autoComplete="additional-name"
          className={styles.textInput}
          placeholder={t("patronymicPlaceholder")}
          value={middleName}
          onChange={(e) => setMiddleName(e.target.value)}
          aria-label={t("patronymicPlaceholder")}
        />

        <div className={styles.phoneWrap}>
          <span className={styles.countryCode} aria-hidden>
            {COUNTRY_CODE}
          </span>
          <input
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            className={styles.phoneInput}
            placeholder={t("phonePlaceholder")}
            value={displayPhone}
            onChange={handlePhoneChange}
            aria-label={t("phonePlaceholder")}
          />
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <button
          type="submit"
          className={styles.submitBtn}
          disabled={!isValid || loading}
        >
          {loading ? "..." : t("submit")}
        </button>

        <p className={styles.legal}>
          {t.rich("legal", {
            userAgreement: (chunks) => (
              <button
                type="button"
                className={styles.legalLink}
                onClick={() =>
                  setDocView({
                    url: "/docs/html/user_agreement.html",
                    title: t("docTitleUserAgreement"),
                  })
                }
              >
                {chunks}
              </button>
            ),
            privacyPolicy: (chunks) => (
              <button
                type="button"
                className={styles.legalLink}
                onClick={() =>
                  setDocView({
                    url: "/docs/html/privacy_policy.html",
                    title: t("docTitlePrivacyPolicy"),
                  })
                }
              >
                {chunks}
              </button>
            ),
          })}
        </p>
      </form>

      {docView && (
        <AuthRegistrationDocViewer
          url={docView.url}
          title={docView.title}
          onClose={() => setDocView(null)}
        />
      )}
    </div>
  );
}
