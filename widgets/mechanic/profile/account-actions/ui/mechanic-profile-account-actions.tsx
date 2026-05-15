"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { LogOut } from "lucide-react";
import styles from "./mechanic-profile-account-actions.module.scss";

interface MechanicProfileAccountActionsProps {
  onLogoutClick: () => void;
}

export function MechanicProfileAccountActions({
  onLogoutClick,
}: MechanicProfileAccountActionsProps) {
  const t = useTranslations("mechanicProfile.actions");

  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={styles.logoutBtn}
        onClick={onLogoutClick}
      >
        <LogOut size={16} strokeWidth={1.8} aria-hidden />
        <span>{t("logout")}</span>
      </button>
    </div>
  );
}
