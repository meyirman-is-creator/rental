"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AuthSupportButton } from "@/features/auth/shared/support";
import { clearTokens, clearUser } from "@/entities/auth/session";
import { useAppDispatch } from "@/shared/lib/hooks";
import styles from "./upload-document-header.module.scss";

interface UploadDocumentHeaderProps {
  onSupportOpen: () => void;
}

export function UploadDocumentHeader({ onSupportOpen }: UploadDocumentHeaderProps) {
  const tCommon = useTranslations("common");
  const router = useRouter();
  const dispatch = useAppDispatch();

  const handleLogout = useCallback(() => {
    clearTokens();
    dispatch(clearUser());
    router.push("/auth");
  }, [dispatch, router]);

  return (
    <header className={styles.header}>
      <button
        type="button"
        className={styles.logoutBtn}
        onClick={handleLogout}
        aria-label={tCommon("sidebar.logout")}
        title={tCommon("sidebar.logout")}
      >
        {tCommon("sidebar.logout")}
      </button>

      <div className={styles.headerRight}>
        <AuthSupportButton onClick={onSupportOpen} />
      </div>
    </header>
  );
}
