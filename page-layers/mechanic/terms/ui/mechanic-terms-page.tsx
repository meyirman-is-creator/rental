"use client";

import { useTranslations } from "next-intl";
import { useMechanicHeaderTitle } from "@/features/mechanic/shared";
import { MechanicTermsView } from "@/widgets/mechanic/terms";
import styles from "./mechanic-terms-page.module.scss";

export function MechanicTermsPage() {
  const t = useTranslations("mechanicTerms");
  useMechanicHeaderTitle(t("title"));

  return (
    <div className={styles.wrapper}>
      <MechanicTermsView />
    </div>
  );
}
