"use client";

import React, { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack } from "react-icons/md";
import { AuthRegistrationChangeEmailDocViewer } from "@/features/auth/auth-registration-change-email";
import { changeEmail } from "@/entities/auth";
import styles from "./page.module.scss";

export default function ChangeEmailPage() {
  const t = useTranslations("authRegistrationChangeEmail");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromClient = searchParams.get("from") === "client";
  const emailFromUrl = searchParams.get("email")?.trim() ?? "";

  const [email, setEmail] = useState(emailFromUrl);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setEmail(emailFromUrl);
  }, [emailFromUrl]);

  // Страница только для смены почты; без email в URL — на set-email
  useEffect(() => {
    if (emailFromUrl) return;
    const setEmailUrl = fromClient
      ? "/auth/registration/set-email?from=client"
      : `/auth/registration/set-email?${searchParams.toString()}`;
    router.replace(setEmailUrl);
  }, [emailFromUrl, fromClient, searchParams, router]);
  const [error, setError] = useState<string | null>(null);
  const [docView, setDocView] = useState<{ url: string; title: string } | null>(null);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = email.trim();
      if (!trimmed || loading) return;

      setLoading(true);
      setError(null);

      try {
        await changeEmail(trimmed);
        const params = new URLSearchParams({ email: trimmed });
        if (fromClient) params.set("from", "client");
        router.push(`/auth/registration/verify-email?${params.toString()}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    [email, loading, fromClient, router]
  );

  const backHref = fromClient
    ? "/client/list"
    : `/auth/registration/verify-sms?${searchParams.toString()}`;

  if (!emailFromUrl) {
    return null;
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
      </header>

      <form className={styles.content} onSubmit={handleSubmit}>
        <h1 className={styles.headline}>{t("changeEmailHeadlineChange")}</h1>
        <p className={styles.description}>{t("changeEmailDescriptionChange")}</p>

        <input
          type="email"
          autoComplete="email"
          className={styles.textInput}
          placeholder={t("emailPlaceholder")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-label={t("emailPlaceholder")}
        />

        {error && <p className={styles.error}>{error}</p>}

        <button
          type="submit"
          className={styles.submitBtn}
          disabled={!email.trim() || loading}
        >
          {loading ? "..." : t("submitButton")}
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
        <AuthRegistrationChangeEmailDocViewer
          url={docView.url}
          title={docView.title}
          onClose={() => setDocView(null)}
        />
      )}
    </div>
  );
}
