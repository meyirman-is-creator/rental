"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack, MdCheckCircle, MdRadioButtonUnchecked, MdContentCopy } from "react-icons/md";
import { AuthRegistrationFinishDocViewer } from "@/features/auth/auth-registration-finish-page";
import { signContract } from "@/entities/contracts";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { fetchMe, selectUser, getMe, saveMeCache } from "@/entities/auth";
import styles from "./page.module.scss";

const CONTRACT_TYPES = ["USER_AGREEMENT", "CONSENT_TO_DATA_PROCESSING", "MAIN_CONTRACT"] as const;

export default function RegistrationFinishPage() {
  const t = useTranslations("authRegistrationFinish");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  const fullName = [user?.lastName, user?.firstName, user?.middleName].filter(Boolean).join(" ");
  const login = user?.phone ?? "";
  const email = user?.email ?? "";
  const visitorId = user?.id ?? "";

  const [signature, setSignature] = useState("");

  useEffect(() => {
    if (user?.digitalSignature) setSignature(user.digitalSignature);
  }, [user?.digitalSignature]);

  const [checks, setChecks] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [signingIndex, setSigningIndex] = useState<number | null>(null);
  const [signError, setSignError] = useState<string | null>(null);
  const [docView, setDocView] = useState<{ url: string; title: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    setChecks([
      !!user.userAgreementSigned,
      !!user.consentSigned,
      !!user.mainContractSigned,
    ]);
  }, [user?.userAgreementSigned, user?.consentSigned, user?.mainContractSigned, user]);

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
          const next: [boolean, boolean, boolean] = [...prev];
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

  const injectData = useMemo(
    () =>
      docView?.url.includes("main_contract")
        ? {
            full_name: fullName,
            login,
            client_id: visitorId,
            digital_signature: signature,
          }
        : undefined,
    [docView?.url, fullName, login, visitorId, signature]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!allChecked) return;
      try {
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
      } catch {
        // ignore — cookie may be stale, middleware will fetch fresh me on redirect
      }
      router.push("/auth/upload-document");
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
              <span className={styles.cardLabel}>{t("labelFullName")}</span>
              <button
                type="button"
                className={styles.cardCopyBtn}
                onClick={() => copyToClipboard(fullName)}
                aria-label={tCommon("actions.copy")}
                disabled={!fullName}
              >
                <MdContentCopy size={18} />
              </button>
            </div>
            <span className={styles.cardValue}>{fullName || "—"}</span>
          </div>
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
              <span className={styles.cardLabel}>{t("labelEmail")}</span>
              <button
                type="button"
                className={styles.cardCopyBtn}
                onClick={() => copyToClipboard(email)}
                aria-label={tCommon("actions.copy")}
                disabled={!email}
              >
                <MdContentCopy size={18} />
              </button>
            </div>
            <span className={styles.cardValue}>{email || "—"}</span>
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
          injectData={injectData}
        />
      )}
    </div>
  );
}
