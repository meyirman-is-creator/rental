"use client";

import React, { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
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
  ProfileHeader,
} from "@/widgets/client-profile";
import styles from "./client-profile-page.module.scss";

export function ClientProfilePage() {
  const t = useTranslations("clientProfile");
  const router = useRouter();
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

  const handleBack = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/client/map");
  }, [router]);

  const handleLogout = useCallback(() => {
    setLogoutOpen(false);
    logout();
  }, [logout]);

  const handleDeleteAccount = useCallback(() => {
    setDeleteOpen(false);
    deleteAccount();
  }, [deleteAccount]);

  if (!user && status === "loading") {
    return (
      <div className={styles.container}>
        <div className={styles.loadingWrapper}>
          <div className={styles.spinner} />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.container}>
        <ProfileHeader
          title={t("title")}
          onBack={handleBack}
          backAriaLabel={t("back")}
        />
        <p className={styles.errorText}>{t("errors.failedToLoad")}</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <ProfileHeader
        title={t("title")}
        onBack={handleBack}
        backAriaLabel={t("back")}
      />

      <div className={styles.scroll}>
        <ProfileAvatar
          user={user}
          onOpenSelfie={
            user.selfieUrl
              ? () => openPhoto(user.selfieUrl!, t("photoTitleSelfie"))
              : undefined
          }
          openPhotoAriaLabel={t("viewer.openPhoto")}
        />

        <PersonalInfo user={user} fullName={fullName} />

        <DocumentsSection
          user={user}
          application={application}
          onOpenPhoto={openPhoto}
        />

        <AccountActions
          onLogoutClick={() => setLogoutOpen(true)}
          onDeleteClick={() => setDeleteOpen(true)}
        />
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
