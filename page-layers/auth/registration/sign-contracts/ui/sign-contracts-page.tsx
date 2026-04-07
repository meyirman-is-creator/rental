"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { MdArrowBack } from "react-icons/md";
import { AuthRegistrationFinishDocViewer } from "@/features/auth/shared/contract-inject";
import { AuthSupportWithSheet } from "@/features/auth/shared/support";
import {
  SignContractsForm,
  useSignContracts,
} from "@/features/auth/registration/sign-contracts";
import formStyles from "@/features/auth/registration/sign-contracts/ui/sign-contracts-form.module.scss";

export function SignContractsPage() {
  const t = useTranslations("authRegistrationFinish");
  const tCommon = useTranslations("common");

  const s = useSignContracts({
    userAgreement: t("docTitleUserAgreement"),
    personalData: t("docTitlePersonalData"),
    mainContract: t("docTitleMainContract"),
  });

  const cardRows = [
    { label: t("labelFullName"), value: s.fullName },
    { label: t("labelLogin"), value: s.login },
    { label: t("labelId"), value: s.visitorId, small: true as const },
    { label: t("labelSignature"), value: s.signature, small: true as const },
  ];

  const checkKeys = ["checkAgreement", "checkPersonalData", "checkContract"] as const;

  const checkLabels: [React.ReactNode, React.ReactNode, React.ReactNode] = [
    t.rich(checkKeys[0], {
      link: (chunks) => (
        <span
          className={formStyles.checkLink}
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation();
            s.openDocAt(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.stopPropagation();
              s.openDocAt(0);
            }
          }}
        >
          {chunks}
        </span>
      ),
    }),
    t.rich(checkKeys[1], {
      link: (chunks) => (
        <span
          className={formStyles.checkLink}
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation();
            s.openDocAt(1);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.stopPropagation();
              s.openDocAt(1);
            }
          }}
        >
          {chunks}
        </span>
      ),
    }),
    t.rich(checkKeys[2], {
      link: (chunks) => (
        <span
          className={formStyles.checkLink}
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation();
            s.openDocAt(2);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.stopPropagation();
              s.openDocAt(2);
            }
          }}
        >
          {chunks}
        </span>
      ),
    }),
  ];

  return (
    <div className={formStyles.container}>
      <header className={formStyles.header}>
        <Link
          href="/auth/registration"
          className={formStyles.backLink}
          aria-label={tCommon("actions.back")}
        >
          <MdArrowBack size={26} />
        </Link>
        <AuthSupportWithSheet />
      </header>

      <SignContractsForm
        headline={t("headline")}
        subheadline={t("subheadline")}
        cardRows={cardRows}
        copyLabel={tCommon("actions.copy")}
        signError={s.signError}
        checks={s.checks}
        signingIndex={s.signingIndex}
        onSignRow={s.handleSignRow}
        signingLabel={t("signing")}
        checkLabels={checkLabels}
        submitLabel={t("submit")}
        allChecked={s.allChecked}
        onSubmit={s.handleSubmit}
      />

      {s.docView && (
        <AuthRegistrationFinishDocViewer
          url={s.docView.url}
          title={s.docView.title}
          onClose={s.closeDoc}
          injectData={s.injectData}
        />
      )}
    </div>
  );
}
