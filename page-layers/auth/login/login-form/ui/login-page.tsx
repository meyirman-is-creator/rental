"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { AuthDocViewer } from "@/features/auth/shared/doc-viewer";
import { AuthSupportWithSheet } from "@/features/auth/shared/support";
import { LoginForm, useLoginForm } from "@/features/auth/login/login-form";
import formStyles from "@/features/auth/login/login-form/ui/login-form.module.scss";

export function LoginPage() {
  const p = useLoginForm();
  const t = useTranslations("authLogin");
  const tCommon = useTranslations("common");

  return (
    <div className={formStyles.container}>
      <header className={formStyles.header}>
        <Link
          href="/auth"
          className={formStyles.backLink}
          aria-label={tCommon("actions.back")}
        >
          <ArrowLeft size={26} />
        </Link>
        <AuthSupportWithSheet />
      </header>

      <LoginForm
        headline={t("headline")}
        subheadline={t("subheadline")}
        phonePlaceholder={t("phonePlaceholder")}
        submitLabel={t("submit")}
        country={p.country}
        onCountryChange={p.setCountry}
        countryAriaLabel={t("countryLabel")}
        countrySearchPlaceholder={t("countrySearchPlaceholder")}
        displayValue={p.displayValue}
        onPhoneChange={p.handlePhoneInputChange}
        onSubmit={p.handleSubmit}
        error={p.error}
        isValid={p.isValid}
        loading={p.loading}
        legal={t.rich("legal", {
          userAgreement: (chunks) => (
            <button
              type="button"
              className={formStyles.legalLink}
              onClick={() =>
                p.openDoc("/docs/html/user_agreement.html", t("docTitleUserAgreement"))
              }
            >
              {chunks}
            </button>
          ),
          privacyPolicy: (chunks) => (
            <button
              type="button"
              className={formStyles.legalLink}
              onClick={() =>
                p.openDoc("/docs/html/privacy_policy.html", t("docTitlePrivacyPolicy"))
              }
            >
              {chunks}
            </button>
          ),
        })}
        newUserPrompt={t("newUserPrompt")}
        registerLabel={t("register")}
        registerHref="/auth/registration"
      />

      {p.docView && (
        <AuthDocViewer
          url={p.docView.url}
          title={p.docView.title}
          onClose={p.closeDoc}
        />
      )}
    </div>
  );
}
