"use client";

import { useTranslations } from "next-intl";
import styles from "./mechanic-notifications-view.module.scss";

export function MechanicNotificationsView() {
  const t = useTranslations("mechanicNotifications");

  return (
    <div className={styles.wrapper}>
      <div className={styles.empty}>{t("empty")}</div>
    </div>
  );
}
