"use client";

import React, { useCallback, useLayoutEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import { useLogout } from "@/features/auth/logout";
import {
  FullscreenPhoto,
  useDeleteAccount,
  useProfileData,
  useProfilePhotoViewer,
} from "@/features/client/profile";
import { ConfirmModal } from "@/features/client/shared/confirm-modal";
import {
  AccountActions,
  DocumentsSection,
  PersonalInfo,
  ProfileAvatar,
} from "@/widgets/client/profile";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { ClientProfileSkeleton } from "./client-profile-skeleton";
import styles from "./client-profile-page.module.scss";

export function ClientProfilePage() {
  const router = useRouter();
  const t = useTranslations("clientProfile");
  const tCommon = useTranslations("common");
  const { user, status, application } = useProfileData();
  const { viewer, openPhoto, closePhoto } = useProfilePhotoViewer();
  const logout = useLogout();
  const deleteAccount = useDeleteAccount();

  const [logoutOpen, setLogoutOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const fullName = useMemo(() => {
    if (!user) return "";
    return [user.lastName, user.firstName, user.middleName]
      .filter((p) => p && p.trim())
      .join(" ");
  }, [user]);

  const handleLogout = useCallback(() => {
    setLogoutOpen(false);
    logout();
  }, [logout]);

  const handleDeleteAccount = useCallback(() => {
    setDeleteOpen(false);
    deleteAccount();
  }, [deleteAccount]);

  const { setHeader } = useClientAppHeader();

  useLayoutEffect(() => {
    setHeader({
      title: t("title"),
      left: (
        <button
          type="button"
          className={styles.headerBackBtn}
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

  if (!user && status === "loading") {
    return (
      <div className={styles.container}>
        <ClientProfileSkeleton busyLabel={t("title")} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.container}>
        <p className={styles.errorText}>{t("errors.failedToLoad")}</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.scroll}>
        <div className={`${styles.rise} ${styles.d1}`}>
          <ProfileAvatar
            user={user}
            onOpenSelfie={
              user.selfieUrl
                ? () => openPhoto(user.selfieUrl!, t("photoTitleSelfie"))
                : undefined
            }
            openPhotoAriaLabel={t("viewer.openPhoto")}
          />
        </div>

        <div className={`${styles.rise} ${styles.d2}`}>
          <PersonalInfo user={user} fullName={fullName} />
        </div>

        <div className={`${styles.rise} ${styles.d3}`}>
          <DocumentsSection
            user={user}
            application={application}
            onOpenPhoto={openPhoto}
          />
        </div>

        <div className={`${styles.rise} ${styles.d4}`}>
          <AccountActions
            onLogoutClick={() => setLogoutOpen(true)}
            onDeleteClick={() => setDeleteOpen(true)}
          />
        </div>
      </div>

      <FullscreenPhoto
        open={viewer != null}
        url={viewer?.url ?? null}
        title={viewer?.title}
        onClose={closePhoto}
        closeAriaLabel={t("viewer.close")}
      />

      <ConfirmModal
        open={logoutOpen}
        title={t("logoutConfirm.title")}
        message={t("logoutConfirm.message")}
        confirmLabel={t("logoutConfirm.confirm")}
        cancelLabel={t("logoutConfirm.cancel")}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
      />

      <ConfirmModal
        open={deleteOpen}
        tone="danger"
        title={t("deleteConfirm.title")}
        message={t("deleteConfirm.message")}
        confirmLabel={t("deleteConfirm.confirm")}
        cancelLabel={t("deleteConfirm.cancel")}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDeleteAccount}
      />
    </div>
  );
}
