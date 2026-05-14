"use client";

import React, { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import { PaymentContent } from "@/features/client/terms/payment";
import shellStyles from "./client-terms-shell.module.scss";

export function ClientPaymentPage() {
  const router = useRouter();
  const t = useTranslations("clientTerms");
  const tCommon = useTranslations("common");
  const { setHeader } = useClientAppHeader();

  useLayoutEffect(() => {
    setHeader({
      title: t("docs.payment.title"),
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

  return (
    <div className={shellStyles.page}>
      <div className={shellStyles.scroll}>
        <PaymentContent />
      </div>
    </div>
  );
}
