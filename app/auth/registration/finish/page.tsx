"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack, MdCheckCircle, MdRadioButtonUnchecked, MdContentCopy } from "react-icons/md";
import { AuthRegistrationFinishDocViewer } from "@/features/auth/auth-registration-finish-page";
import { getMe } from "@/entities/auth";
import { signContract } from "@/entities/contracts";
import styles from "./page.module.scss";

const CONTRACT_TYPES = ["USER_AGREEMENT", "CONSENT_TO_DATA_PROCESSING", "MAIN_CONTRACT"] as const;

export default function RegistrationFinishPage() {
  const t = useTranslations("authRegistrationFinish");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const searchParams = useSearchParams();

  const [login, setLogin] = useState(searchParams.get("login") || "");
  const [visitorId, setVisitorId] = useState(searchParams.get("id") || "");
  const [signature, setSignature] = useState(searchParams.get("signature") || "");

  const [checks, setChecks] = useState([false, false, false]);
  const [signingIndex, setSigningIndex] = useState<number | null>(null);
  const [signError, setSignError] = useState<string | null>(null);
  const [docView, setDocView] = useState<{ url: string; title: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    getMe()
      .then((me) => {
        if (cancelled) return;
        setLogin((prev) => me.phone ?? prev);
        setVisitorId((prev) => me.shortId ?? me.id ?? prev);
        setSignature((prev) => me.digitalSignature ?? prev);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const allChecked = checks.every(Boolean);

  const copyToClipboard = useCallback((text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text).catch(() => {});
  }, []);

  const handleSignRow = useCallback(
    async (index: number) => {
      if (checks[index]) return;
      setSignError(null);
      setSigningIndex(index);
      try {
        const result = await signContract(CONTRACT_TYPES[index], null, null);
        setChecks((prev) => {
          const next = [...prev];
          next[index] = true;
          return next;
        });
        if (result.digitalSignature) setSignature(result.digitalSignature);
      } catch (e) {
        setSignError(e instanceof Error ? e.message : String(e));
      } finally {
        setSigningIndex(null);
      }
    },
    [checks]
  );

  const docUrls = useMemo(
    () => [
      { url: "/docs/html/user_agreement.html", title: t("docTitleUserAgreement") },
      { url: "/docs/html/consent_to_the_processing_of_personaldata.html", title: t("docTitlePersonalData") },
      { url: "/docs/html/main_contract.html", title: t("docTitleMainContract") },
    ],
    [t]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!allChecked) return;
      // TODO: подписание договора на бэкенде
      router.push("/");
    },
    [allChecked, router]
  );

  const checkKeys = ["checkAgreement", "checkPersonalData", "checkContract"] as const;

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
        <p className={styles.subheadline}>{t("subheadline")}</p>

        <div className={styles.card}>
          <div className={styles.cardRow}>
            <div className={styles.cardLabelRow}>
              <span className={styles.cardLabel}>{t("labelLogin")}</span>
              <button
                type="button"
                className={styles.cardCopyBtn}
                onClick={() => copyToClipboard(login)}
                aria-label={tCommon("actions.copy")}
                disabled={!login}
              >
                <MdContentCopy size={18} />
              </button>
            </div>
            <span className={styles.cardValue}>{login}</span>
          </div>
          <div className={styles.cardRow}>
            <div className={styles.cardLabelRow}>
              <span className={styles.cardLabel}>{t("labelId")}</span>
              <button
                type="button"
                className={styles.cardCopyBtn}
                onClick={() => copyToClipboard(visitorId)}
                aria-label={tCommon("actions.copy")}
                disabled={!visitorId}
              >
                <MdContentCopy size={18} />
              </button>
            </div>
            <span className={styles.cardValueSmall}>{visitorId}</span>
          </div>
          <div className={styles.cardRow}>
            <div className={styles.cardLabelRow}>
              <span className={styles.cardLabel}>{t("labelSignature")}</span>
              <button
                type="button"
                className={styles.cardCopyBtn}
                onClick={() => copyToClipboard(signature)}
                aria-label={tCommon("actions.copy")}
                disabled={!signature}
              >
                <MdContentCopy size={18} />
              </button>
            </div>
            <span className={styles.cardValueSmall}>{signature}</span>
          </div>
        </div>

        {signError && (
          <p className={styles.signError} role="alert">
            {signError}
          </p>
        )}
        <div className={styles.checkboxes}>
          {checkKeys.map((key, index) => (
            <button
              key={key}
              type="button"
              className={styles.checkRow}
              onClick={() => handleSignRow(index)}
              aria-pressed={checks[index]}
              disabled={signingIndex !== null}
            >
              {checks[index] ? (
                <MdCheckCircle size={24} className={styles.checkIconActive} />
              ) : signingIndex === index ? (
                <span className={styles.checkSpinner} aria-hidden />
              ) : (
                <MdRadioButtonUnchecked size={24} className={styles.checkIcon} />
              )}
              <span className={styles.checkLabel}>
                {t.rich(key, {
                  link: (chunks) => (
                    <span
                      className={styles.checkLink}
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        setDocView(docUrls[index]);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.stopPropagation();
                          setDocView(docUrls[index]);
                        }
                      }}
                    >
                      {chunks}
                    </span>
                  ),
                })}
                {signingIndex === index && (
                  <span className={styles.checkSigning}> {t("signing")}</span>
                )}
              </span>
            </button>
          ))}
        </div>

        <button
          type="submit"
          className={styles.submitBtn}
          disabled={!allChecked}
        >
          {t("submit")}
        </button>
      </form>

      {docView && (
        <AuthRegistrationFinishDocViewer
          url={docView.url}
          title={docView.title}
          onClose={() => setDocView(null)}
          injectData={
            docView.url.includes("main_contract")
              ? {
                  full_name: "",
                  login,
                  client_id: visitorId,
                  digital_signature: signature,
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
