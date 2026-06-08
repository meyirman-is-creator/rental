"use client";

import styles from "./registration-progress-bar.module.scss";

/**
 * Этапы регистрации (сквозной прогресс):
 * 1) enterPhone     — /auth/registration (имя + фамилия + телефон)
 * 2) verifyPhone    — /auth/registration/verify-sms (SMS)
 * 3) contract1      — /auth/registration/finish (1-й договор подписан)
 * 4) contract2      — /auth/registration/finish (2-й договор подписан)
 * 5) contract3      — /auth/registration/finish (3-й договор подписан)
 * 6) done           — переход в /auth/upload-document
 */
export type RegistrationProgressStep =
  | "enterPhone"
  | "verifyPhone"
  | "contract1"
  | "contract2"
  | "contract3"
  | "done";

const STEP_ORDER: RegistrationProgressStep[] = [
  "enterPhone",
  "verifyPhone",
  "contract1",
  "contract2",
  "contract3",
  "done",
];

/** Общее число «делений» прогресс-бара (без `done`, который = 100 %). */
export const REGISTRATION_TOTAL_STEPS = 5;

interface RegistrationProgressBarProps {
  current: RegistrationProgressStep;
  ariaLabel?: string;
}

function stepIndex(step: RegistrationProgressStep): number {
  const idx = STEP_ORDER.indexOf(step);
  return idx >= 0 ? idx : 0;
}

export function RegistrationProgressBar({
  current,
  ariaLabel,
}: RegistrationProgressBarProps) {
  const completedIdx =
    current === "done" ? REGISTRATION_TOTAL_STEPS : stepIndex(current);
  const percent = Math.min(
    100,
    Math.round((completedIdx / REGISTRATION_TOTAL_STEPS) * 100)
  );

  return (
    <div
      className={styles.wrap}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={REGISTRATION_TOTAL_STEPS}
      aria-valuenow={completedIdx}
      aria-label={ariaLabel ?? "Registration progress"}
    >
      <div className={styles.track}>
        <div className={styles.fill} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
