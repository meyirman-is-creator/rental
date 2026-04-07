"use client";

import { UploadDocumentConsentDocViewer } from "@/features/auth/upload-document/consent-doc-viewer";
import { CustomDatePicker } from "@/features/auth/upload-document/validation";
import type { PersonalInfoFormProps } from "../model/use-personal-info";
import styles from "./personal-info-form.module.scss";

export function PersonalInfoForm(props: PersonalInfoFormProps) {
  const {
    t,
    firstName,
    lastName,
    passportNumber,
    iin,
    dateOfBirth,
    passportExpiry,
    errors,
    isCitizen,
    isValid,
    monthNames,
    todayStr,
    tomorrowStr,
    currentYear,
    expiryMinYear,
    expiryMaxYear,
    saveError,
    submitting,
    showConsentViewer,
    setShowConsentViewer,
    handleChange,
    saveOnBlur,
    handleContinue,
    handleSubmit,
    onBack,
  } = props;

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
              onChange={(v) => {
                handleChange("dateOfBirth", v);
                saveOnBlur({ dateOfBirth: v });
              }}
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

          {!isCitizen && (
            <div className={styles.fieldGroup}>
              <label className={styles.label} htmlFor="passportExpiry">
                {t("passportExpiry")} <span className={styles.required}>*</span>
              </label>
              <CustomDatePicker
                id="passportExpiry"
                value={passportExpiry}
                onChange={(v) => {
                  handleChange("passportExpiry", v);
                  saveOnBlur({ passportExpiry: v });
                }}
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
              onClick={onBack}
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
