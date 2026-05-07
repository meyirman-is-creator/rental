"use client";

import { useTranslations } from "next-intl";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import { useMechanicHeaderTitle } from "@/features/mechanic/shared";
import { MechanicProfileView } from "@/widgets/mechanic/profile";
import styles from "./mechanic-profile-page.module.scss";

export function MechanicProfilePage() {
  const t = useTranslations("mechanicProfile");
  const user = useAppSelector(selectUser);

  useMechanicHeaderTitle(t("title"));

  if (!user) {
    return <div className={styles.loading}>{t("loading")}</div>;
  }

  return (
    <div className={styles.wrapper}>
      <MechanicProfileView user={user} />
    </div>
  );
}
