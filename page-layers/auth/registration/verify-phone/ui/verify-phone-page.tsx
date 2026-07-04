"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { AuthSupportWithSheet } from "@/features/auth/shared/support";
import {
  VerifyPhoneForm,
  useVerifyPhone,
} from "@/features/auth/registration/verify-phone";
import { RegistrationProgressBar } from "@/widgets/auth/registration/progress-bar";
import formStyles from "@/features/auth/registration/verify-phone/ui/verify-phone-form.module.scss";

export function VerifyPhonePage() {
  const v = useVerifyPhone();
  const t = useTranslations("authRegistrationVerify");
  const tCommon = useTranslations("common");

  const phoneNumber = v.displayPhone || "+7 (771) 465 25 16";
  const description = (
    <>
      {t("channelHint", { phoneNumber })}
      <br />
      {t("descriptionLine2")}
    </>
  );

  const resendWaitingContent = t.rich("resendPrompt", {
    count: v.resendSeconds,
    seconds: (chunks) => (
      <span className={formStyles.resendSeconds}>{chunks}</span>
    ),
  });

  return (
    <div className={formStyles.container}>
      <header className={formStyles.header}>
        <Link
          href="/auth/registration"
          className={formStyles.backLink}
          aria-label={tCommon("actions.back")}
        >
          <ArrowLeft size={26} />
        </Link>
        <AuthSupportWithSheet />
      </header>

      <RegistrationProgressBar
        current="verifyPhone"
        ariaLabel={t("progressAriaLabel")}
      />

      <VerifyPhoneForm
        headline={t("headline")}
        description={description}
        code={v.code}
        onDigitChange={v.setDigit}
        onCodeKeyDown={v.handleKeyDown}
        onCodePaste={v.handlePaste}
        onSubmit={v.handleSubmit}
        inputRefs={v.inputRefs}
        error={v.error}
        loading={v.loading}
        isValid={v.isValid}
        submitLabel={t("submitButton")}
        codeInputAriaLabel={t("headline")}
        canResend={v.canResend}
        onResend={v.handleResend}
        resendReadyLabel={t("resendReady")}
        resendWaitingContent={resendWaitingContent}
      />
    </div>
  );
}
