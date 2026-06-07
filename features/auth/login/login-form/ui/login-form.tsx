"use client";

import Link from "next/link";
import { CountryPicker } from "@/widgets/auth/shared/country-picker";
import { placeholderForCountry, type Country } from "@/shared/lib/phone-country";
import styles from "./login-form.module.scss";

export interface LoginFormProps {
  headline: string;
  subheadline: string;
  phonePlaceholder: string;
  submitLabel: string;
  country: Country;
  onCountryChange: (country: Country) => void;
  countryAriaLabel?: string;
  countrySearchPlaceholder?: string;
  displayValue: string;
  onPhoneChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  error: string | null;
  isValid: boolean;
  loading: boolean;
  legal: React.ReactNode;
  newUserPrompt: string;
  registerLabel: string;
  registerHref: string;
}

export function LoginForm({
  headline,
  subheadline,
  phonePlaceholder,
  submitLabel,
  country,
  onCountryChange,
  countryAriaLabel,
  countrySearchPlaceholder,
  displayValue,
  onPhoneChange,
  onSubmit,
  error,
  isValid,
  loading,
  legal,
  newUserPrompt,
  registerLabel,
  registerHref,
}: LoginFormProps) {
  return (
    <form className={styles.content} onSubmit={onSubmit}>
      <h1 className={styles.headline}>{headline}</h1>
      <p className={styles.subheadline}>{subheadline}</p>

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
          value={displayValue}
          onChange={onPhoneChange}
          aria-label={phonePlaceholder || headline}
        />
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <button
        type="submit"
        className={styles.submitBtn}
        disabled={!isValid || loading}
      >
        {loading ? "..." : submitLabel}
      </button>

      <p className={styles.legal}>{legal}</p>

      <div className={styles.registerPrompt}>
        <span className={styles.registerPromptText}>{newUserPrompt}</span>
        <Link href={registerHref} className={styles.registerLink}>
          {registerLabel}
        </Link>
      </div>
    </form>
  );
}
