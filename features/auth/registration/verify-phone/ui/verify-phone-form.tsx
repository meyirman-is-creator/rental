"use client";

import styles from "./verify-phone-form.module.scss";

export interface VerifyPhoneFormProps {
  headline: string;
  description: React.ReactNode;
  code: string[];
  onDigitChange: (index: number, value: string) => void;
  onCodeKeyDown: (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => void;
  onCodePaste: (e: React.ClipboardEvent) => void;
  onSubmit: (e: React.FormEvent) => void;
  inputRefs: React.MutableRefObject<(HTMLInputElement | null)[]>;
  error: string | null;
  loading: boolean;
  isValid: boolean;
  submitLabel: string;
  codeInputAriaLabel: string;
  canResend: boolean;
  onResend: () => void;
  resendReadyLabel: string;
  resendWaitingContent: React.ReactNode;
}

export function VerifyPhoneForm({
  headline,
  description,
  code,
  onDigitChange,
  onCodeKeyDown,
  onCodePaste,
  onSubmit,
  inputRefs,
  error,
  loading,
  isValid,
  submitLabel,
  codeInputAriaLabel,
  canResend,
  onResend,
  resendReadyLabel,
  resendWaitingContent,
}: VerifyPhoneFormProps) {
  return (
    <form className={styles.content} onSubmit={onSubmit}>
      <h1 className={styles.headline}>{headline}</h1>
      <p className={styles.description}>{description}</p>

      <div className={styles.codeRow} onPaste={onCodePaste}>
        {code.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="tel"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={1}
            className={styles.codeInput}
            value={digit}
            onChange={(e) => onDigitChange(index, e.target.value)}
            onKeyDown={(e) => onCodeKeyDown(index, e)}
            aria-label={codeInputAriaLabel}
          />
        ))}
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <button
        type="submit"
        className={styles.submitBtn}
        disabled={!isValid || loading}
      >
        {loading ? "..." : submitLabel}
      </button>

      <p className={styles.resend}>
        {canResend ? (
          <button type="button" className={styles.resendBtn} onClick={onResend}>
            {resendReadyLabel}
          </button>
        ) : (
          resendWaitingContent
        )}
      </p>
    </form>
  );
}
