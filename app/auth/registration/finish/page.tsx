"use client";

import React, { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack, MdCheckCircle, MdRadioButtonUnchecked } from "react-icons/md";
import { AuthRegistrationFinishDocViewer } from "@/features/auth/auth-registration-finish-page";
import styles from "./page.module.scss";

export default function RegistrationFinishPage() {
  const t = useTranslations("authRegistrationFinish");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const searchParams = useSearchParams();

  const fullName = searchParams.get("name") || "Sarsenbay Bekasyl Bahadyrulu";
  const login = searchParams.get("login") || "71333333331";
  const visitorId = searchParams.get("id") || "656433-sdad3-r4r4efd6765r-vffgf--vfrtr5ee-e-e5e-5er-er-e-r-5t--t--5-t--er-e-re-r-er-e-e--e-r455665656t445454545454";
  const signature = searchParams.get("signature") || "sdasdkaskdakdkoadoaskdoaksdokaodik-qdo3-0k3kdpokedpkkdpkepfpkdsfskdfpkdfkspdkfpskfpskf";

  const [checks, setChecks] = useState([false, false, false]);
  const [docView, setDocView] = useState<{ url: string; title: string } | null>(null);

  const allChecked = checks.every(Boolean);

  const toggleCheck = useCallback((index: number) => {
    setChecks((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      return next;
    });
  }, []);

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
            <span className={styles.cardLabel}>{t("labelFullName")}</span>
            <span className={styles.cardValue}>{fullName}</span>
          </div>
          <div className={styles.cardRow}>
            <span className={styles.cardLabel}>{t("labelLogin")}</span>
            <span className={styles.cardValue}>{login}</span>
          </div>
          <div className={styles.cardRow}>
            <span className={styles.cardLabel}>{t("labelId")}</span>
            <span className={styles.cardValueSmall}>{visitorId}</span>
          </div>
          <div className={styles.cardRow}>
            <span className={styles.cardLabel}>{t("labelSignature")}</span>
            <span className={styles.cardValueSmall}>{signature}</span>
          </div>
        </div>

        <div className={styles.checkboxes}>
          {checkKeys.map((key, index) => (
            <button
              key={key}
              type="button"
              className={styles.checkRow}
              onClick={() => toggleCheck(index)}
              aria-pressed={checks[index]}
            >
              {checks[index] ? (
                <MdCheckCircle size={24} className={styles.checkIconActive} />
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
                  full_name: fullName,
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
