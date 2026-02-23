"use client";

import React, { useState, useCallback, useMemo, useEffect, useRef } from "react";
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
import { getMe, getMyApplication, uploadDocuments } from "@/entities/auth";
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
  const [initialLoadDone, setInitialLoadDone] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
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

  // Normalize API date (ISO datetime) to YYYY-MM-DD for form/date picker
  const toDateOnly = (v: string | null | undefined) =>
    v && typeof v === "string" && v.length >= 10 ? v.slice(0, 10) : v ?? "";

  // Initial load: pre-fill from me() and myApplication()
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [user, application] = await Promise.all([
          getMe(),
          getMyApplication(),
        ]);
        if (cancelled) return;
        if (user.firstName != null) setFirstName(user.firstName);
        if (user.lastName != null) setLastName(user.lastName);
        if (user.middleName != null) setPatronymic(user.middleName);
        if (user.birthDate != null) setDateOfBirth(toDateOnly(user.birthDate));
        setIin(application?.iin ?? user.iin ?? "");
        if (user.passportNumber != null) setPassportNumber(user.passportNumber);
        if (user.driversLicenseExpiry != null)
          setDriverLicenseExpiry(toDateOnly(user.driversLicenseExpiry));
        if (application?.idCardExpiry != null) {
          const expiry = toDateOnly(application.idCardExpiry);
          setIdCardExpiry(expiry);
          setPassportExpiry(expiry); // тот же idCardExpiry для не-граждан (срок паспорта)
        }
        setInitialLoadDone(true);
      } catch {
        setInitialLoadDone(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  type InputOverrides = Partial<{
    dateOfBirth: string;
    passportExpiry: string;
    idCardExpiry: string;
    driverLicenseExpiry: string;
  }>;

  type SaveableField =
    | "firstName"
    | "lastName"
    | "patronymic"
    | "dateOfBirth"
    | "passportExpiry"
    | "idCardExpiry"
    | "driverLicenseExpiry"
    | "passportNumber"
    | "iin";

  /** Build payload with only one field (for blur → send only changed field). */
  const buildPartialInput = useCallback(
    (field: SaveableField): Record<string, string | boolean | null> => {
      const empty = (s: string) => (s.trim() || null) as string | null;
      switch (field) {
        case "firstName":
          return { firstName: empty(firstName) };
        case "lastName":
          return { lastName: empty(lastName) };
        case "patronymic":
          return { middleName: empty(patronymic) };
        case "dateOfBirth":
          return { birthDate: dateOfBirth || null };
        case "driverLicenseExpiry":
          return { driversLicenseExpiry: driverLicenseExpiry || null };
        case "passportExpiry":
          return { idCardExpiry: passportExpiry || null };
        case "idCardExpiry":
          return { idCardExpiry: idCardExpiry || null };
        case "passportNumber":
          return { passportNumber: empty(passportNumber) };
        case "iin":
          return { iin: iin.replace(/\D/g, "") || null };
        default:
          return {};
      }
    },
    [
      firstName,
      lastName,
      patronymic,
      dateOfBirth,
      driverLicenseExpiry,
      passportExpiry,
      idCardExpiry,
      passportNumber,
      iin,
    ]
  );

  /** Build payload from date-picker overrides only (API key names). */
  const buildPartialInputFromOverrides = useCallback(
    (overrides: InputOverrides): Record<string, string | boolean | null> => {
      const out: Record<string, string | null> = {};
      if (overrides.dateOfBirth !== undefined)
        out.birthDate = overrides.dateOfBirth || null;
      if (overrides.driverLicenseExpiry !== undefined)
        out.driversLicenseExpiry = overrides.driverLicenseExpiry || null;
      if (overrides.idCardExpiry !== undefined)
        out.idCardExpiry = overrides.idCardExpiry || null;
      if (overrides.passportExpiry !== undefined)
        out.idCardExpiry = overrides.passportExpiry || null;
      return out;
    },
    []
  );

  /** Full form payload (for submit only). */
  const buildInput = useCallback(() => {
    const input: Record<string, string | boolean | null | undefined> = {
      firstName: firstName.trim() || null,
      lastName: lastName.trim() || null,
      middleName: patronymic.trim() || null,
      birthDate: dateOfBirth || null,
      driversLicenseExpiry: driverLicenseExpiry || null,
      isCitizenKz: isCitizen,
    };
    if (isCitizen) {
      input.iin = iin.replace(/\D/g, "") || null;
      input.idCardExpiry = idCardExpiry || null;
    } else {
      input.passportNumber = passportNumber.trim() || null;
      input.idCardExpiry = passportExpiry || null;
    }
    return input;
  }, [
    firstName,
    lastName,
    patronymic,
    dateOfBirth,
    driverLicenseExpiry,
    isCitizen,
    iin,
    idCardExpiry,
    passportNumber,
    passportExpiry,
  ]);

  /** Проверяет, что все поля в payload проходят валидацию; при ошибке возвращает false. */
  const isPartialPayloadValid = useCallback(
    (payload: Record<string, string | boolean | null>): boolean => {
      const v = (name: InformationsFieldName, value: string) =>
        !validateInformationsField(name, value, {
          isCitizen,
          birthDate: dateOfBirth,
        });
      const str = (x: unknown) => (x != null && typeof x === "string" ? x : "");
      if ("firstName" in payload && !v("firstName", str(payload.firstName)))
        return false;
      if ("lastName" in payload && !v("lastName", str(payload.lastName)))
        return false;
      if ("middleName" in payload) {
        // отчество необязательное, не валидируем
      }
      if ("birthDate" in payload && !v("dateOfBirth", str(payload.birthDate)))
        return false;
      if ("driversLicenseExpiry" in payload && !v("driverLicenseExpiry", str(payload.driversLicenseExpiry)))
        return false;
      if ("idCardExpiry" in payload) {
        const val = str(payload.idCardExpiry);
        if (!v(isCitizen ? "idCardExpiry" : "passportExpiry", val))
          return false;
      }
      if ("passportNumber" in payload && !v("passportNumber", str(payload.passportNumber)))
        return false;
      if ("iin" in payload && !v("iin", str(payload.iin)))
        return false;
      return true;
    },
    [isCitizen, dateOfBirth]
  );

  const saveOnBlur = useCallback(
    (fieldOrOverrides?: SaveableField | InputOverrides) => {
      if (!initialLoadDone || !hasUserChangedRef.current) return;
      setSaveError(null);
      let payload: Record<string, string | boolean | null>;
      if (typeof fieldOrOverrides === "string") {
        payload = buildPartialInput(fieldOrOverrides);
      } else if (fieldOrOverrides && typeof fieldOrOverrides === "object") {
        const overrides = fieldOrOverrides as InputOverrides;
        if (
          overrides.dateOfBirth === undefined &&
          overrides.passportExpiry === undefined &&
          overrides.idCardExpiry === undefined &&
          overrides.driverLicenseExpiry === undefined
        ) {
          return;
        }
        payload = buildPartialInputFromOverrides(overrides);
      } else {
        return;
      }
      if (Object.keys(payload).length === 0) return;
      if (!isPartialPayloadValid(payload)) return;
      uploadDocuments(payload).catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        setSaveError(msg || "Ошибка сохранения");
      });
    },
    [
      initialLoadDone,
      buildPartialInput,
      buildPartialInputFromOverrides,
      isPartialPayloadValid,
    ]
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
    [updateField, isCitizen, iin]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitError(null);
      if (!isValid) return;
      setSubmitting(true);
      try {
        await uploadDocuments(buildInput());
        router.push("/auth");
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        setSubmitError(msg || "Не удалось отправить данные");
      } finally {
        setSubmitting(false);
      }
    },
    [isValid, router, buildInput]
  );

  const backHref = "/auth/upload-document";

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
          {submitError && (
            <p className={styles.errorMessage} role="alert">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            className={styles.continueBtn}
            disabled={!isValid || submitting}
          >
            {submitting ? "..." : t("continueButton")}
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
