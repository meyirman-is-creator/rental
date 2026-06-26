"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { AuthDocViewer } from "@/features/auth/shared/doc-viewer";
import { AuthSupportWithSheet } from "@/features/auth/shared/support";
import {
  EnterPhoneForm,
  useEnterPhone,
} from "@/features/auth/registration/enter-phone";
import { RegistrationProgressBar } from "@/widgets/auth/registration/progress-bar";
import formStyles from "@/features/auth/registration/enter-phone/ui/enter-phone-form.module.scss";

export function EnterPhonePage() {
  const p = useEnterPhone();
  const t = useTranslations("authRegistration");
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

      <RegistrationProgressBar
        current="enterPhone"
        ariaLabel={t("progressAriaLabel")}
      />

      <EnterPhoneForm
        country={p.country}
        onCountryChange={p.setCountry}
        countryAriaLabel={t("countryLabel")}
        countrySearchPlaceholder={t("countrySearchPlaceholder")}
        firstName={p.firstName}
        lastName={p.lastName}
        promoCode={p.promoCode}
        onFirstNameChange={(e) => p.setFirstName(e.target.value)}
        onLastNameChange={(e) => p.setLastName(e.target.value)}
        onPromoCodeChange={(e) =>
          p.setPromoCode(e.target.value.toUpperCase().replace(/\s+/g, ""))
        }
        displayPhone={p.displayPhone}
        onPhoneChange={p.handlePhoneChange}
        onSubmit={p.handleSubmit}
        error={p.error}
        isValid={p.isValid}
        loading={p.loading}
        headline={t("headline")}
        subheadline={t("subheadline")}
        namePlaceholder={t("namePlaceholder")}
        surnamePlaceholder={t("surnamePlaceholder")}
        phonePlaceholder={t("phonePlaceholder")}
        promoCodePlaceholder={t("promoCodePlaceholder")}
        submitLabel={t("submit")}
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
