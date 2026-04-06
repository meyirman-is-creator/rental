"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack, MdCheckCircle, MdRadioButtonUnchecked } from "react-icons/md";
import { AuthRegistrationFinishDocViewer } from "@/features/auth/shared/contract-inject";
import { signContract } from "@/entities/contracts";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { fetchMe, selectUser, getMe, saveMeCache, getRedirectAfterLogin } from "@/entities/auth";
import { AuthSupportWithSheet } from "@/features/shared/support";
import { UserInfoCard } from "@/widgets/auth/registration/user-info-card";
import styles from "./sign-contracts-form.module.scss";

const CONTRACT_TYPES = ["USER_AGREEMENT", "CONSENT_TO_DATA_PROCESSING", "MAIN_CONTRACT"] as const;

export function SignContractsForm() {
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
        // ignore
      }
      const me2 = await getMe().catch(() => null);
      const redirectUrl = me2 ? getRedirectAfterLogin(me2) : "/auth/upload-document";
      router.push(redirectUrl);
    },
    [allChecked, router]
  );

  const checkKeys = ["checkAgreement", "checkPersonalData", "checkContract"] as const;

  const cardRows = useMemo(
    () => [
      { label: t("labelFullName"), value: fullName },
      { label: t("labelLogin"), value: login },
      { label: t("labelEmail"), value: email },
      { label: t("labelId"), value: visitorId, small: true },
      { label: t("labelSignature"), value: signature, small: true },
    ],
    [t, fullName, login, email, visitorId, signature]
  );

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
        <AuthSupportWithSheet />
      </header>

      <form className={styles.content} onSubmit={handleSubmit}>
        <h1 className={styles.headline}>{t("headline")}</h1>
        <p className={styles.subheadline}>{t("subheadline")}</p>

        <UserInfoCard rows={cardRows} copyLabel={tCommon("actions.copy")} />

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
