"use client";

import React, { useLayoutEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  HelpCircle,
  Info,
  Lock,
  ShieldCheck,
  CreditCard,
  Handshake,
  FileText,
  Package,
  Undo2,
  BookOpen,
} from "lucide-react";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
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
  const tCommon = useTranslations("common");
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
          <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
        </button>
      ),
      right: <ThemeToggle ariaLabel={tCommon("actions.themeToggle")} />,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, tCommon, setHeader, router]);

  const openLegalTitle = useMemo(() => {
    if (!openLegal) return "";
    return t(`docs.${openLegal}.title`);
  }, [openLegal, t]);

  return (
    <div className={shellStyles.page}>
      <div className={shellStyles.scroll}>
        <TermsDocHero
          icon={<BookOpen size={22} strokeWidth={1.8} aria-hidden />}
          title={t("heroTitle")}
          subtitle={t("heroSubtitle")}
        />

        <TermsSectionGroup label={t("sections.information")}>
          <TermsDocRow
            icon={<HelpCircle size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
            title={t("docs.faqs.title")}
            subtitle={t("docs.faqs.subtitle")}
            badge={String(faqQuestions.length)}
            href="/client/terms/faqs"
          />
          <TermsDocRow
            icon={<Info size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
            title={t("docs.about.title")}
            subtitle={t("docs.about.subtitle")}
            href="/client/terms/about"
          />
        </TermsSectionGroup>

        <TermsSectionGroup label={t("sections.agreements")}>
          <TermsDocRow
            icon={<ShieldCheck size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
            title={t("docs.personalAgreement.title")}
            subtitle={t("docs.personalAgreement.subtitle")}
            onClick={() => setOpenLegal("personalAgreement")}
          />
          <TermsDocRow
            icon={<Lock size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
            title={t("docs.personalData.title")}
            subtitle={t("docs.personalData.subtitle")}
            onClick={() => setOpenLegal("personalData")}
          />
          <TermsDocRow
            icon={<CreditCard size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
            title={t("docs.payment.title")}
            subtitle={t("docs.payment.subtitle")}
            onClick={() => setOpenPaymentPdf(true)}
          />
        </TermsSectionGroup>

        <TermsSectionGroup label={t("sections.contracts")}>
          <TermsDocRow
            icon={<FileText size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
            title={t("docs.mainContract.title")}
            subtitle={t("docs.mainContract.subtitle")}
            onClick={() => setOpenLegal("mainContract")}
          />
          <TermsDocRow
            icon={<Handshake size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
            title={t("docs.guarantee.title")}
            subtitle={t("docs.guarantee.subtitle")}
            onClick={() => setOpenLegal("guarantee")}
          />
          <TermsDocRow
            icon={<Package size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
            title={t("docs.acceptance.title")}
            subtitle={t("docs.acceptance.subtitle")}
            onClick={() => setOpenLegal("acceptance")}
          />
          <TermsDocRow
            icon={<Undo2 size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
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
