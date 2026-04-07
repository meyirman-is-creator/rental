"use client";

import { MdCheckCircle, MdRadioButtonUnchecked } from "react-icons/md";
import { UserInfoCard } from "@/widgets/auth/registration/user-info-card";
import styles from "./sign-contracts-form.module.scss";

export interface SignContractsCardRow {
  label: string;
  value: string;
  small?: boolean;
}

export interface SignContractsFormProps {
  headline: string;
  subheadline: string;
  cardRows: SignContractsCardRow[];
  copyLabel: string;
  signError: string | null;
  checks: [boolean, boolean, boolean];
  signingIndex: number | null;
  onSignRow: (index: number) => void;
  signingLabel: string;
  checkLabels: [React.ReactNode, React.ReactNode, React.ReactNode];
  submitLabel: string;
  allChecked: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function SignContractsForm({
  headline,
  subheadline,
  cardRows,
  copyLabel,
  signError,
  checks,
  signingIndex,
  onSignRow,
  signingLabel,
  checkLabels,
  submitLabel,
  allChecked,
  onSubmit,
}: SignContractsFormProps) {
  return (
    <form className={styles.content} onSubmit={onSubmit}>
      <h1 className={styles.headline}>{headline}</h1>
      <p className={styles.subheadline}>{subheadline}</p>

      <UserInfoCard rows={cardRows} copyLabel={copyLabel} />

      {signError && (
        <p className={styles.signError} role="alert">
          {signError}
        </p>
      )}
      <div className={styles.checkboxes}>
        {checkLabels.map((labelContent, index) => (
          <button
            key={index}
            type="button"
            className={styles.checkRow}
            onClick={() => onSignRow(index)}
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
              {labelContent}
              {signingIndex === index && (
                <span className={styles.checkSigning}> {signingLabel}</span>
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
        {submitLabel}
      </button>
    </form>
  );
}
