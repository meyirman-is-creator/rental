"use client";

import styles from "./change-email-form.module.scss";

export interface ChangeEmailFormProps {
  headline: string;
  description: string;
  emailPlaceholder: string;
  submitLabel: string;
  email: string;
  onEmailChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  error: string | null;
  loading: boolean;
  legal: React.ReactNode;
}

export function ChangeEmailForm({
  headline,
  description,
  emailPlaceholder,
  submitLabel,
  email,
  onEmailChange,
  onSubmit,
  error,
  loading,
  legal,
}: ChangeEmailFormProps) {
  return (
    <form className={styles.content} onSubmit={onSubmit}>
      <h1 className={styles.headline}>{headline}</h1>
      <p className={styles.description}>{description}</p>

      <input
        type="email"
        autoComplete="email"
        className={styles.textInput}
        placeholder={emailPlaceholder}
        value={email}
        onChange={onEmailChange}
        aria-label={emailPlaceholder}
      />

      {error && <p className={styles.error}>{error}</p>}

      <button
        type="submit"
        className={styles.submitBtn}
        disabled={!email.trim() || loading}
      >
        {loading ? "..." : submitLabel}
      </button>

      <p className={styles.legal}>{legal}</p>
    </form>
  );
}
