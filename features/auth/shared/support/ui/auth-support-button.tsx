"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Headphones } from "lucide-react";
import styles from "./auth-support-button.module.scss";

export interface AuthSupportButtonProps {
  onClick: () => void;
  className?: string;
}

export function AuthSupportButton({ onClick, className }: AuthSupportButtonProps) {
  const tCommon = useTranslations("common");
  const label = tCommon("sidebar.support");

  return (
    <button
      type="button"
      className={className ? `${styles.supportBtn} ${className}` : styles.supportBtn}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      <Headphones size={22} aria-hidden />
    </button>
  );
}
