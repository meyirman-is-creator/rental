"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Trash2, LogOut } from "lucide-react";
import styles from "./account-actions.module.scss";

export interface AccountActionsProps {
  onLogoutClick: () => void;
  onDeleteClick: () => void;
}

export function AccountActions({ onLogoutClick, onDeleteClick }: AccountActionsProps) {
  const t = useTranslations("clientProfile");

  return (
    <div className={styles.bottomActions}>
      <button
        type="button"
        className={styles.logoutBtn}
        onClick={onLogoutClick}
      >
        <LogOut size={16} strokeWidth={1.8} />
        <span>{t("actions.logout")}</span>
      </button>
      <button
        type="button"
        className={styles.deleteBtn}
        onClick={onDeleteClick}
      >
        <Trash2 size={14} strokeWidth={1.8} />
        <span>{t("actions.deleteAccount")}</span>
      </button>
    </div>
  );
}
