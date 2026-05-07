"use client";

import { useTranslations } from "next-intl";
import { useMechanicHeaderTitle } from "@/features/mechanic/shared";
import { MechanicNotificationsView } from "@/widgets/mechanic/notifications";
import styles from "./mechanic-notifications-page.module.scss";

export function MechanicNotificationsPage() {
  const t = useTranslations("mechanicNotifications");
  useMechanicHeaderTitle(t("title"));

  return (
    <div className={styles.wrapper}>
      <MechanicNotificationsView />
    </div>
  );
}
