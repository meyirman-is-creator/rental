"use client";

import React, { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack } from "react-icons/md";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { AboutContent } from "@/features/client/terms/about";
import shellStyles from "./client-terms-shell.module.scss";

export function ClientAboutPage() {
  const router = useRouter();
  const t = useTranslations("clientTerms");
  const { setHeader } = useClientAppHeader();

  useLayoutEffect(() => {
    setHeader({
      title: t("docs.about.title"),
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
        <AboutContent />
      </div>
    </div>
  );
}
