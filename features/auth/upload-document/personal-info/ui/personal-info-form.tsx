"use client";

import React, { useState, useCallback, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  validateInformationsField,
  isInformationsFormValid,
  CustomDatePicker,
  type InformationsFieldName,
} from "@/features/auth/upload-document/validation";
import { UploadDocumentConsentDocViewer } from "@/features/auth/upload-document/consent-doc-viewer";
import { uploadDocuments, getMe, getMyApplication, saveMeCache } from "@/entities/auth";
import type { DocumentUploadInput } from "@/entities/auth/model/types";
import { FIELD_TO_FILE_KEY } from "@/entities/auth";
import { buildInput, type FormState, type InputOverrides, type SaveableField } from "../lib/build-payload";
import { saveOnBlur as doSaveOnBlur } from "../lib/save-on-blur";
import { updateUrlFromForm } from "../lib/url-sync";
import styles from "./personal-info-form.module.scss";

type FormErrors = Record<string, string>;

export function PersonalInfoForm() {
  const t = useTranslations("authUploadDocumentInformations");
  const router = useRouter();
  const searchParams = useSearchParams();
  const isCitizen = searchParams.get("citizen") === "true";

  const getParam = (key: string) => searchParams.get(key) ?? "";

  const [firstName, setFirstName] = useState(() => getParam("firstName"));
  const [lastName, setLastName] = useState(() => getParam("lastName"));
  const [patronymic, setPatronymic] = useState(() => getParam("patronymic"));
  const [passportNumber, setPassportNumber] = useState(() => getParam("passportNumber"));
  const [iin, setIin] = useState(() => getParam("iin"));
  const [dateOfBirth, setDateOfBirth] = useState(() => getParam("birthDate"));
  const [passportExpiry, setPassportExpiry] = useState(() => getParam("passportExpiry"));
  const [idCardExpiry, setIdCardExpiry] = useState(() => getParam("idCardExpiry"));
  const [driverLicenseExpiry, setDriverLicenseExpiry] = useState(() => getParam("driverLicenseExpiry"));
  const [errors, setErrors] = useState<FormErrors>({});
  const [showConsentViewer, setShowConsentViewer] = useState(false);
  const [initialLoadDone] = useState(true);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const hasUserChangedRef = useRef(false);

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
    firstName, lastName, dateOfBirth, driverLicenseExpiry,
    passportNumber, passportExpiry, iin, idCardExpiry,
  };
  const isValid = isInformationsFormValid(formData, errors, isCitizen);

  const formState: FormState = {
    firstName, lastName, patronymic, dateOfBirth,
    driverLicenseExpiry, passportExpiry, idCardExpiry,
    passportNumber, iin, isCitizen,
  };

  const doUrlUpdate = useCallback(() => {
    updateUrlFromForm(new URLSearchParams(searchParams.toString()), formState, router);
  }, [searchParams, formState, router]);

  const saveOnBlur = useCallback(
    (fieldOrOverrides?: SaveableField | InputOverrides) => {
      if (!initialLoadDone || !hasUserChangedRef.current) return;
      doSaveOnBlur(fieldOrOverrides, {
        state: formState,
        isValid,
        onSaveError: setSaveError,
        onUrlUpdate: doUrlUpdate,
      });
    },
    [initialLoadDone, formState, isValid, doUrlUpdate]
  );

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
      hasUserChangedRef.current = true;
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
    [updateField, isCitizen, iin, t]
  );

  const photoStepKeys = useMemo(
    () =>
      isCitizen
        ? ["id_front", "id_back", "drivers_license", "selfie_with_license", "selfie"]
        : ["passport", "selfie_with_passport", "drivers_license", "selfie_with_license", "selfie"],
    [isCitizen]
  );

  const citizenQuery = isCitizen ? "?citizen=true" : "?citizen=false";
  const backHref = `/auth/upload-document${citizenQuery}`;

  const handleContinue = useCallback(async () => {
    if (!isValid) return;
    setSaveError(null);
    setSubmitting(true);
    try {
      await uploadDocuments({ driversLicenseExpiry: driverLicenseExpiry || null } as DocumentUploadInput);
      const [me, application] = await Promise.all([getMe(), getMyApplication().catch(() => null)]);
      const expiry = isCitizen ? idCardExpiry : passportExpiry;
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
        firstName: firstName.trim() || null,
        lastName: lastName.trim() || null,
        patronymic: patronymic.trim() || null,
        iin: iin || null,
        passportNumber: passportNumber.trim() || null,
        birthDate: dateOfBirth || null,
        driverLicenseExpiry: driverLicenseExpiry || null,
        idCardExpiry: expiry || null,
        passportExpiry: expiry || null,
        documentFrontUrl: me.documentFrontUrl,
        documentBackUrl: me.documentBackUrl,
        selfieUrl: me.selfieUrl,
        driversLicenseUrl: application?.driversLicenseUrl ?? null,
        selfieWithLicenseUrl: application?.selfieWithLicenseUrl ?? null,
      });
      const src: Record<string, string | null> = {
        documentFrontUrl: me.documentFrontUrl,
        documentBackUrl: me.documentBackUrl,
        selfieUrl: me.selfieUrl,
        driversLicenseUrl: application?.driversLicenseUrl ?? null,
        selfieWithLicenseUrl: application?.selfieWithLicenseUrl ?? null,
      };
      const urls: Record<string, string> = {};
      for (const [field, value] of Object.entries(src)) {
        if (!value) continue;
        const keys = FIELD_TO_FILE_KEY[field as keyof typeof FIELD_TO_FILE_KEY];
        if (keys) {
          for (const fk of keys) {
            if (photoStepKeys.includes(fk)) {
              urls[fk] = value;
              break;
            }
          }
        }
      }
      let stepIndex = 0;
      for (let i = 0; i < photoStepKeys.length; i++) {
        if (!urls[photoStepKeys[i]]) {
          stepIndex = i;
          break;
        }
        stepIndex = i + 1;
      }
      if (stepIndex >= photoStepKeys.length) stepIndex = photoStepKeys.length - 1;
      const params = new URLSearchParams(searchParams.toString());
      params.set("citizen", String(isCitizen));
      params.set("step", String(stepIndex));
      if (firstName.trim()) params.set("firstName", firstName.trim());
      if (lastName.trim()) params.set("lastName", lastName.trim());
      if (patronymic.trim()) params.set("patronymic", patronymic.trim());
      if (dateOfBirth) params.set("birthDate", dateOfBirth);
      if (iin) params.set("iin", iin);
      if (passportNumber.trim()) params.set("passportNumber", passportNumber.trim());
      if (driverLicenseExpiry) params.set("driverLicenseExpiry", driverLicenseExpiry);
      if (expiry) {
        params.set("idCardExpiry", expiry);
        params.set("passportExpiry", expiry);
      }
      if (me.documentFrontUrl) params.set("documentFrontUrl", me.documentFrontUrl);
      if (me.documentBackUrl) params.set("documentBackUrl", me.documentBackUrl);
      if (me.selfieUrl) params.set("selfieUrl", me.selfieUrl);
      if (application?.driversLicenseUrl) params.set("driversLicenseUrl", application.driversLicenseUrl);
      if (application?.selfieWithLicenseUrl) params.set("selfieWithLicenseUrl", application.selfieWithLicenseUrl);
      router.push(`/auth/upload-document/photos?${params.toString()}`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  }, [
    isValid, isCitizen, photoStepKeys, searchParams, router,
    driverLicenseExpiry, firstName, lastName, patronymic,
    dateOfBirth, iin, passportNumber, idCardExpiry, passportExpiry,
  ]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      handleContinue();
    },
    [handleContinue]
  );

  return (
    <div className={styles.container}>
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
              onBlur={() => saveOnBlur("firstName")}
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
              onBlur={() => saveOnBlur("lastName")}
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
              onChange={(e) => {
                hasUserChangedRef.current = true;
                setPatronymic(e.target.value);
              }}
              onBlur={() => saveOnBlur("patronymic")}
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
                  onBlur={() => saveOnBlur("iin")}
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
                  onBlur={() => saveOnBlur("passportNumber")}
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
              onChange={(v) => { handleChange("dateOfBirth", v); saveOnBlur({ dateOfBirth: v }); }}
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
                onChange={(v) => { handleChange("idCardExpiry", v); saveOnBlur({ idCardExpiry: v }); }}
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
                onChange={(v) => { handleChange("passportExpiry", v); saveOnBlur({ passportExpiry: v }); }}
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
              onChange={(v) => { handleChange("driverLicenseExpiry", v); saveOnBlur({ driverLicenseExpiry: v }); }}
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

          {saveError && (
            <p className={styles.errorMessage} role="alert">
              {saveError}
            </p>
          )}

          <div className={styles.buttonArea}>
            <button
              type="button"
              className={styles.backButton}
              onClick={() => router.push(backHref)}
              aria-label={t("back")}
            >
              {t("back")}
            </button>
            <button
              type="button"
              className={styles.continueBtn}
              disabled={!isValid || submitting}
              onClick={handleContinue}
            >
              {submitting ? "…" : t("continueButton")}
            </button>
          </div>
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
