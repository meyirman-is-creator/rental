"use client";

import React, { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack } from "react-icons/md";
import {
  validateInformationsField,
  isInformationsFormValid,
  CustomDatePicker,
  type InformationsFieldName,
} from "@/features/auth/upload-document-informations";
import { UploadDocumentConsentDocViewer } from "@/features/auth/auth-upload-document/upload-document-consent-doc-viewer";
import styles from "./page.module.scss";

type FormErrors = Record<string, string>;

export default function UploadDocumentInformationsPage() {
  const t = useTranslations("authUploadDocumentInformations");
  const router = useRouter();
  const searchParams = useSearchParams();
  const isCitizen = searchParams.get("citizen") === "true";

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [patronymic, setPatronymic] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [iin, setIin] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [passportExpiry, setPassportExpiry] = useState("");
  const [idCardExpiry, setIdCardExpiry] = useState("");
  const [driverLicenseExpiry, setDriverLicenseExpiry] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [showConsentViewer, setShowConsentViewer] = useState(false);

  const monthNames = useMemo(
    () => [
      t("monthJan"), t("monthFeb"), t("monthMar"), t("monthApr"),
      t("monthMay"), t("monthJun"), t("monthJul"), t("monthAug"),
      t("monthSep"), t("monthOct"), t("monthNov"), t("monthDec"),
    ],
    [t]
  );

  const { todayStr, tomorrowStr, currentYear, expiryMinYear, expiryMaxYear } = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const pad = (n: number) => String(n).padStart(2, "0");
    const todayStr = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
    const tomorrowStr = `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`;
    const currentYear = now.getFullYear();
    const expiryMinYear = tomorrow.getFullYear();
    const expiryMaxYear = expiryMinYear + 15;
    return { todayStr, tomorrowStr, currentYear, expiryMinYear, expiryMaxYear };
  }, []);

  const formData = {
    firstName,
    lastName,
    dateOfBirth,
    driverLicenseExpiry,
    passportNumber,
    passportExpiry,
    iin,
    idCardExpiry,
  };
  const isValid = isInformationsFormValid(formData, errors, isCitizen);

  const updateField = useCallback(
    (name: InformationsFieldName, value: string) => {
      const errorKey = validateInformationsField(name, value, {
        isCitizen,
        birthDate: dateOfBirth,
      });
      setErrors((prev) => {
        const next = { ...prev };
        if (errorKey) {
          next[name] = t(errorKey);
        } else {
          delete next[name];
        }
        return next;
      });
    },
    [t, isCitizen, dateOfBirth]
  );

  const handleChange = useCallback(
    (name: InformationsFieldName, value: string) => {
      switch (name) {
        case "firstName":
          setFirstName(value);
          break;
        case "lastName":
          setLastName(value);
          break;
        case "passportNumber":
          setPassportNumber(value);
          break;
        case "iin":
          setIin(value.replace(/\D/g, "").slice(0, 12));
          break;
        case "dateOfBirth":
          setDateOfBirth(value);
          break;
        case "passportExpiry":
          setPassportExpiry(value);
          break;
        case "idCardExpiry":
          setIdCardExpiry(value);
          break;
        case "driverLicenseExpiry":
          setDriverLicenseExpiry(value);
          break;
      }
      const valueToValidate = name === "iin" ? value.replace(/\D/g, "").slice(0, 12) : value;
      updateField(name, valueToValidate);
      if (name === "dateOfBirth" && isCitizen && iin) {
        const iinErrorKey = validateInformationsField("iin", iin, {
          isCitizen: true,
          birthDate: value,
        });
        setErrors((prev) => {
          const next = { ...prev };
          if (iinErrorKey) next.iin = t(iinErrorKey);
          else delete next.iin;
          return next;
        });
      }
    },
    [updateField, isCitizen, iin]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!isValid) return;
      // TODO: отправить данные и перейти дальше
      router.push("/auth");
    },
    [isValid, router]
  );

  const backHref = `/auth/upload-document/photo?citizen=${isCitizen}`;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link
          href={backHref}
          className={styles.backLink}
          aria-label={t("back")}
        >
          <MdArrowBack size={26} />
        </Link>
      </header>

      <div className={styles.content}>
        <h1 className={styles.headline}>{t("title")}</h1>
        <p className={styles.subheadline}>{t("description")}</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.fieldGroup}>
            <label className={styles.label} htmlFor="firstName">
              {t("firstName")} <span className={styles.required}>*</span>
            </label>
            <input
              id="firstName"
              type="text"
              autoComplete="given-name"
              className={`${styles.textInput} ${errors.firstName ? styles.textInputError : ""}`}
              placeholder={t("firstName")}
              value={firstName}
              onChange={(e) => handleChange("firstName", e.target.value)}
              aria-label={t("firstName")}
              aria-invalid={!!errors.firstName}
            />
            {errors.firstName && (
              <p className={styles.errorMessage} role="alert">
                {errors.firstName}
              </p>
            )}
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label} htmlFor="lastName">
              {t("lastName")} <span className={styles.required}>*</span>
            </label>
            <input
              id="lastName"
              type="text"
              autoComplete="family-name"
              className={`${styles.textInput} ${errors.lastName ? styles.textInputError : ""}`}
              placeholder={t("lastName")}
              value={lastName}
              onChange={(e) => handleChange("lastName", e.target.value)}
              aria-label={t("lastName")}
              aria-invalid={!!errors.lastName}
            />
            {errors.lastName && (
              <p className={styles.errorMessage} role="alert">
                {errors.lastName}
              </p>
            )}
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label} htmlFor="patronymic">
              {t("patronymic")}
            </label>
            <input
              id="patronymic"
              type="text"
              autoComplete="off"
              className={styles.textInput}
              placeholder={t("patronymic")}
              value={patronymic}
              onChange={(e) => setPatronymic(e.target.value)}
              aria-label={t("patronymic")}
            />
          </div>

          {isCitizen ? (
            <>
              <div className={styles.fieldGroup}>
                <label className={styles.label} htmlFor="iin">
                  {t("iin")} <span className={styles.required}>*</span>
                </label>
                <input
                  id="iin"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="off"
                  className={`${styles.textInput} ${errors.iin ? styles.textInputError : ""}`}
                  placeholder={t("placeholderIin")}
                  value={iin}
                  onChange={(e) => handleChange("iin", e.target.value)}
                  aria-label={t("iin")}
                  aria-invalid={!!errors.iin}
                  maxLength={12}
                />
                {errors.iin && (
                  <p className={styles.errorMessage} role="alert">
                    {errors.iin}
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div className={styles.fieldGroup}>
                <label className={styles.label} htmlFor="passportNumber">
                  {t("passportNumber")} <span className={styles.required}>*</span>
                </label>
                <input
                  id="passportNumber"
                  type="text"
                  autoComplete="off"
                  className={`${styles.textInput} ${errors.passportNumber ? styles.textInputError : ""}`}
                  placeholder={t("placeholderPassportNumber")}
                  value={passportNumber}
                  onChange={(e) => handleChange("passportNumber", e.target.value)}
                  aria-label={t("passportNumber")}
                  aria-invalid={!!errors.passportNumber}
                />
                {errors.passportNumber && (
                  <p className={styles.errorMessage} role="alert">
                    {errors.passportNumber}
                  </p>
                )}
              </div>
            </>
          )}

          <div className={styles.fieldGroup}>
            <label className={styles.label} htmlFor="dateOfBirth">
              {t("dateOfBirth")} <span className={styles.required}>*</span>
            </label>
            <CustomDatePicker
              id="dateOfBirth"
              value={dateOfBirth}
              onChange={(v) => handleChange("dateOfBirth", v)}
              minYear={1940}
              maxYear={currentYear}
              maxDate={todayStr}
              hasError={!!errors.dateOfBirth}
              monthNames={monthNames}
              placeholderYear={t("placeholderYear")}
              placeholderMonth={t("placeholderMonth")}
              placeholderDay={t("placeholderDay")}
            />
            {errors.dateOfBirth && (
              <p className={styles.errorMessage} role="alert">
                {errors.dateOfBirth}
              </p>
            )}
          </div>

          {isCitizen ? (
            <div className={styles.fieldGroup}>
              <label className={styles.label} htmlFor="idCardExpiry">
                {t("idCardExpiry")} <span className={styles.required}>*</span>
              </label>
              <CustomDatePicker
                id="idCardExpiry"
                value={idCardExpiry}
                onChange={(v) => handleChange("idCardExpiry", v)}
                minYear={expiryMinYear}
                maxYear={expiryMaxYear}
                minDate={tomorrowStr}
                hasError={!!errors.idCardExpiry}
                monthNames={monthNames}
                placeholderYear={t("placeholderYear")}
                placeholderMonth={t("placeholderMonth")}
                placeholderDay={t("placeholderDay")}
              />
              {errors.idCardExpiry && (
                <p className={styles.errorMessage} role="alert">
                  {errors.idCardExpiry}
                </p>
              )}
            </div>
          ) : (
            <div className={styles.fieldGroup}>
              <label className={styles.label} htmlFor="passportExpiry">
                {t("passportExpiry")} <span className={styles.required}>*</span>
              </label>
              <CustomDatePicker
                id="passportExpiry"
                value={passportExpiry}
                onChange={(v) => handleChange("passportExpiry", v)}
                minYear={expiryMinYear}
                maxYear={expiryMaxYear}
                minDate={tomorrowStr}
                hasError={!!errors.passportExpiry}
                monthNames={monthNames}
                placeholderYear={t("placeholderYear")}
                placeholderMonth={t("placeholderMonth")}
                placeholderDay={t("placeholderDay")}
              />
              {errors.passportExpiry && (
                <p className={styles.errorMessage} role="alert">
                  {errors.passportExpiry}
                </p>
              )}
            </div>
          )}

          <div className={styles.fieldGroup}>
            <label className={styles.label} htmlFor="driverLicenseExpiry">
              {t("driverLicenseExpiry")} <span className={styles.required}>*</span>
            </label>
            <CustomDatePicker
              id="driverLicenseExpiry"
              value={driverLicenseExpiry}
              onChange={(v) => handleChange("driverLicenseExpiry", v)}
              minYear={expiryMinYear}
              maxYear={expiryMaxYear}
              minDate={tomorrowStr}
              hasError={!!errors.driverLicenseExpiry}
              monthNames={monthNames}
              placeholderYear={t("placeholderYear")}
              placeholderMonth={t("placeholderMonth")}
              placeholderDay={t("placeholderDay")}
            />
            {errors.driverLicenseExpiry && (
              <p className={styles.errorMessage} role="alert">
                {errors.driverLicenseExpiry}
              </p>
            )}
          </div>

          <p className={styles.consentBlock}>
            {t("consentBeforeLink")}
            <button
              type="button"
              className={styles.consentLink}
              onClick={() => setShowConsentViewer(true)}
            >
              {t("consentLink")}
            </button>
          </p>

          <button
            type="submit"
            className={styles.continueBtn}
            disabled={!isValid}
          >
            {t("continueButton")}
          </button>
        </form>
      </div>

      {showConsentViewer && (
        <UploadDocumentConsentDocViewer
          title={t("consentDocTitle")}
          onClose={() => setShowConsentViewer(false)}
        />
      )}
    </div>
  );
}
