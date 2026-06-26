"use client";

import { CountryPicker } from "@/widgets/auth/shared/country-picker";
import { placeholderForCountry, type Country } from "@/shared/lib/phone-country";
import styles from "./enter-phone-form.module.scss";

export interface EnterPhoneFormProps {
  country: Country;
  onCountryChange: (country: Country) => void;
  countryAriaLabel?: string;
  countrySearchPlaceholder?: string;
  firstName: string;
  lastName: string;
  promoCode: string;
  onFirstNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onLastNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPromoCodeChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  displayPhone: string;
  onPhoneChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  error: string | null;
  isValid: boolean;
  loading: boolean;
  headline: string;
  subheadline: string;
  namePlaceholder: string;
  surnamePlaceholder: string;
  phonePlaceholder: string;
  promoCodePlaceholder: string;
  submitLabel: string;
  legal: React.ReactNode;
}

export function EnterPhoneForm({
  country,
  onCountryChange,
  countryAriaLabel,
  countrySearchPlaceholder,
  firstName,
  lastName,
  promoCode,
  onFirstNameChange,
  onLastNameChange,
  onPromoCodeChange,
  displayPhone,
  onPhoneChange,
  onSubmit,
  error,
  isValid,
  loading,
  headline,
  subheadline,
  namePlaceholder,
  surnamePlaceholder,
  phonePlaceholder,
  promoCodePlaceholder,
  submitLabel,
  legal,
}: EnterPhoneFormProps) {
  return (
    <form className={styles.content} onSubmit={onSubmit}>
      <h1 className={styles.headline}>{headline}</h1>
      <p className={styles.subheadline}>{subheadline}</p>

      <input
        type="text"
        autoComplete="given-name"
        className={styles.textInput}
        placeholder={namePlaceholder}
        value={firstName}
        onChange={onFirstNameChange}
        aria-label={namePlaceholder}
      />
      <input
        type="text"
        autoComplete="family-name"
        className={styles.textInput}
        placeholder={surnamePlaceholder}
        value={lastName}
        onChange={onLastNameChange}
        aria-label={surnamePlaceholder}
      />

      <div className={styles.phoneWrap}>
        <CountryPicker
          country={country}
          onChange={onCountryChange}
          ariaLabel={countryAriaLabel}
          searchPlaceholder={countrySearchPlaceholder}
        />
        <input
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          className={styles.phoneInput}
          placeholder={placeholderForCountry(country)}
          value={displayPhone}
          onChange={onPhoneChange}
          aria-label={phonePlaceholder}
        />
      </div>

      <input
        type="text"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        className={styles.textInput}
        placeholder={promoCodePlaceholder}
        value={promoCode}
        onChange={onPromoCodeChange}
        aria-label={promoCodePlaceholder}
        maxLength={16}
      />

      {error && <p className={styles.error}>{error}</p>}

      <button
        type="submit"
        className={styles.submitBtn}
        disabled={!isValid || loading}
      >
        {loading ? "..." : submitLabel}
      </button>

      <p className={styles.legal}>{legal}</p>
    </form>
  );
}
