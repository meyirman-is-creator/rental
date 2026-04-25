"use client";

import React, { useLayoutEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  MdArrowBack,
  MdHelpOutline,
  MdInfoOutline,
  MdLockOutline,
  MdOutlinePolicy,
  MdCreditCard,
  MdHandshake,
  MdAssignment,
  MdOutlineInventory2,
  MdReply,
  MdMenuBook,
} from "react-icons/md";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import {
  TermsDocHero,
  TermsDocRow,
  TermsSectionGroup,
} from "@/widgets/client/terms";
import {
  TermsDocumentViewer,
  TermsPdfViewer,
  TERMS_LEGAL_DOCS,
  TERMS_ONLINE_PAYMENT_PDF,
  type TermsLegalDocKey,
} from "@/features/client/terms/shared";
import {
  useFaqQuestions,
} from "@/features/client/terms/faq";
import shellStyles from "./client-terms-shell.module.scss";
import styles from "./client-terms-page.module.scss";

export function ClientTermsPage() {
  const router = useRouter();
  const t = useTranslations("clientTerms");
  const { setHeader } = useClientAppHeader();
  const faqQuestions = useFaqQuestions();

  const [openLegal, setOpenLegal] = useState<TermsLegalDocKey | null>(null);
  const [openPaymentPdf, setOpenPaymentPdf] = useState(false);

  useLayoutEffect(() => {
    setHeader({
      title: t("title"),
      left: (
        <button
          type="button"
          className={shellStyles.iconBtn}
          onClick={() => router.back()}
          aria-label={t("back")}
        >
          <MdArrowBack size={22} aria-hidden />
        </button>
      ),
      right: null,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, setHeader, router]);

  const openLegalTitle = useMemo(() => {
    if (!openLegal) return "";
    return t(`docs.${openLegal}.title`);
  }, [openLegal, t]);

  return (
    <div className={shellStyles.page}>
      <div className={shellStyles.scroll}>
        <TermsDocHero
          icon={<MdMenuBook size={22} aria-hidden />}
          title={t("heroTitle")}
          subtitle={t("heroSubtitle")}
        />

        <TermsSectionGroup label={t("sections.information")}>
          <TermsDocRow
            icon={<MdHelpOutline size={20} aria-hidden />}
            iconBg="#E8F3EA"
            iconFg="#1F5B2E"
            title={t("docs.faqs.title")}
            subtitle={t("docs.faqs.subtitle")}
            badge={String(faqQuestions.length)}
            href="/client/terms/faqs"
          />
          <TermsDocRow
            icon={<MdInfoOutline size={20} aria-hidden />}
            iconBg="#F1F2F4"
            iconFg="#1A1A1A"
            title={t("docs.about.title")}
            subtitle={t("docs.about.subtitle")}
            href="/client/terms/about"
          />
        </TermsSectionGroup>

        <TermsSectionGroup label={t("sections.agreements")}>
          <TermsDocRow
            icon={<MdOutlinePolicy size={20} aria-hidden />}
            iconBg="#E7EBF2"
            iconFg="#2B3A55"
            title={t("docs.personalAgreement.title")}
            subtitle={t("docs.personalAgreement.subtitle")}
            onClick={() => setOpenLegal("personalAgreement")}
          />
          <TermsDocRow
            icon={<MdLockOutline size={20} aria-hidden />}
            iconBg="#EFE9F4"
            iconFg="#5B3A86"
            title={t("docs.personalData.title")}
            subtitle={t("docs.personalData.subtitle")}
            onClick={() => setOpenLegal("personalData")}
          />
          <TermsDocRow
            icon={<MdCreditCard size={20} aria-hidden />}
            iconBg="#F1F2F4"
            iconFg="#0F0F10"
            title={t("docs.payment.title")}
            subtitle={t("docs.payment.subtitle")}
            onClick={() => setOpenPaymentPdf(true)}
          />
        </TermsSectionGroup>

        <TermsSectionGroup label={t("sections.contracts")}>
          <TermsDocRow
            icon={<MdAssignment size={20} aria-hidden />}
            iconBg="#F1F2F4"
            iconFg="#0F0F10"
            title={t("docs.mainContract.title")}
            subtitle={t("docs.mainContract.subtitle")}
            onClick={() => setOpenLegal("mainContract")}
          />
          <TermsDocRow
            icon={<MdHandshake size={20} aria-hidden />}
            iconBg="#FDECEC"
            iconFg="#9A1C1C"
            title={t("docs.guarantee.title")}
            subtitle={t("docs.guarantee.subtitle")}
            onClick={() => setOpenLegal("guarantee")}
          />
          <TermsDocRow
            icon={<MdOutlineInventory2 size={20} aria-hidden />}
            iconBg="#E8F3EA"
            iconFg="#1F5B2E"
            title={t("docs.acceptance.title")}
            subtitle={t("docs.acceptance.subtitle")}
            onClick={() => setOpenLegal("acceptance")}
          />
          <TermsDocRow
            icon={<MdReply size={20} aria-hidden />}
            iconBg="#FFF3E0"
            iconFg="#7A4A00"
            title={t("docs.returnAct.title")}
            subtitle={t("docs.returnAct.subtitle")}
            onClick={() => setOpenLegal("returnAct")}
          />
        </TermsSectionGroup>

        <div className={styles.legalFooter}>
          <span className={styles.companyLine}>{t("company")}</span>
          <span className={styles.copyright}>{t("copyright")}</span>
          <span className={styles.support}>{t("supportNote")}</span>
        </div>
      </div>

      {openLegal ? (
        <TermsDocumentViewer
          open
          title={openLegalTitle}
          file={TERMS_LEGAL_DOCS[openLegal].file}
          onClose={() => setOpenLegal(null)}
        />
      ) : null}
      {openPaymentPdf ? (
        <TermsPdfViewer
          open
          title={t("docs.payment.title")}
          src={TERMS_ONLINE_PAYMENT_PDF}
          onClose={() => setOpenPaymentPdf(false)}
        />
      ) : null}
    </div>
  );
}
