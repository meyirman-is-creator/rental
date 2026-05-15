"use client";

import React, { useLayoutEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  BookOpen,
  CreditCard,
  FileText,
  Lock,
  Package,
  ShieldCheck,
  Undo2,
} from "lucide-react";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import {
  MechanicTermsDocHero,
  MechanicTermsDocRow,
  MechanicTermsSectionGroup,
} from "@/widgets/mechanic/terms";
import {
  MechanicDocumentViewer,
  legalDocumentSource,
  type MechanicTermsLegalDocKey,
} from "@/features/mechanic/terms/shared";
import styles from "./mechanic-terms-page.module.scss";

export function MechanicTermsPage() {
  const router = useRouter();
  const t = useTranslations("mechanicTerms");
  const tCommon = useTranslations("common");
  const { setHeader } = useMechanicAppHeader();

  const [openLegal, setOpenLegal] = useState<MechanicTermsLegalDocKey | null>(
    null,
  );

  useLayoutEffect(() => {
    setHeader({
      title: t("title"),
      left: (
        <button
          type="button"
          className={styles.headerBackBtn}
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

  const openLegalSource = useMemo(
    () => (openLegal ? legalDocumentSource(openLegal) : null),
    [openLegal],
  );

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <MechanicTermsDocHero
          icon={<BookOpen size={22} strokeWidth={1.8} aria-hidden />}
          title={t("heroTitle")}
          subtitle={t("heroSubtitle")}
        />

        <MechanicTermsSectionGroup label={t("sections.agreements")}>
          <MechanicTermsDocRow
            icon={<ShieldCheck size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
            title={t("docs.personalAgreement.title")}
            subtitle={t("docs.personalAgreement.subtitle")}
            onClick={() => setOpenLegal("personalAgreement")}
          />
          <MechanicTermsDocRow
            icon={<Lock size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
            title={t("docs.personalData.title")}
            subtitle={t("docs.personalData.subtitle")}
            onClick={() => setOpenLegal("personalData")}
          />
          <MechanicTermsDocRow
            icon={<CreditCard size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
            title={t("docs.mainContract.title")}
            subtitle={t("docs.mainContract.subtitle")}
            onClick={() => setOpenLegal("mainContract")}
          />
        </MechanicTermsSectionGroup>

        <MechanicTermsSectionGroup label={t("sections.contracts")}>
          <MechanicTermsDocRow
            icon={<FileText size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
            title={t("docs.guarantee.title")}
            subtitle={t("docs.guarantee.subtitle")}
            onClick={() => setOpenLegal("guarantee")}
          />
          <MechanicTermsDocRow
            icon={<Package size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
            title={t("docs.acceptance.title")}
            subtitle={t("docs.acceptance.subtitle")}
            onClick={() => setOpenLegal("acceptance")}
          />
          <MechanicTermsDocRow
            icon={<Undo2 size={18} strokeWidth={1.8} aria-hidden />}
            iconBg="var(--accent-tint)"
            iconFg="var(--accent)"
            title={t("docs.returnAct.title")}
            subtitle={t("docs.returnAct.subtitle")}
            onClick={() => setOpenLegal("returnAct")}
          />
        </MechanicTermsSectionGroup>

        <div className={styles.legalFooter}>
          <span className={styles.companyLine}>{t("company")}</span>
          <span className={styles.copyright}>{t("copyright")}</span>
          <span className={styles.support}>{t("supportNote")}</span>
        </div>
      </div>

      <MechanicDocumentViewer
        open={openLegal != null}
        title={openLegalTitle}
        source={openLegalSource}
        onClose={() => setOpenLegal(null)}
      />
    </div>
  );
}
