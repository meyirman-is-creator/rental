"use client";

import React, { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack } from "react-icons/md";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { FaqAnswer, useFaqQuestion } from "@/features/client/terms/faq";
import shellStyles from "./client-terms-shell.module.scss";
import styles from "./client-faq-detail-page.module.scss";

export function ClientFaqDetailPage({ id }: { id: string }) {
  const router = useRouter();
  const t = useTranslations("clientTerms");
  const { setHeader } = useClientAppHeader();
  const question = useFaqQuestion(id);

  useLayoutEffect(() => {
    setHeader({
      title: t("docs.faqs.title"),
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

  return (
    <div className={shellStyles.page}>
      <div className={shellStyles.scroll}>
        {question ? (
          <FaqAnswer question={question} />
        ) : (
          <div className={styles.notFound}>
            <div className={styles.notFoundTitle}>{t("faqs.empty.title")}</div>
            <div className={styles.notFoundHint}>{t("faqs.empty.hint")}</div>
          </div>
        )}
      </div>
    </div>
  );
}
