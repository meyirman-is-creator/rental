"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { MdArrowBack } from "react-icons/md";
import { AuthSupportWithSheet } from "@/features/auth/shared/support";
import {
  VerifyLoginSmsForm,
  useVerifyLoginSms,
} from "@/features/auth/login/verify-sms";
import formStyles from "@/features/auth/login/verify-sms/ui/verify-login-sms-form.module.scss";

export function VerifyLoginSmsPage() {
  const v = useVerifyLoginSms();
  const t = useTranslations("authLoginVerify");
  const tCommon = useTranslations("common");

  const descriptionLine1 = t("descriptionLine1", {
    phoneNumber: v.displayPhone || "+7 (771) 465 25 16",
  });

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
          href="/auth/login"
          className={formStyles.backLink}
          aria-label={tCommon("actions.back")}
        >
          <MdArrowBack size={26} />
        </Link>
        <AuthSupportWithSheet />
      </header>

      <VerifyLoginSmsForm
        headline={t("headline")}
        descriptionLine1={descriptionLine1}
        descriptionLine2={t("descriptionLine2")}
        changePhoneLabel={t("changePhone")}
        showChangePhoneLink={Boolean(v.displayPhone)}
        changePhoneHref="/auth/login"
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
