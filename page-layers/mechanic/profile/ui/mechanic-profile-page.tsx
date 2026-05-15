"use client";

import React, { useCallback, useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import { useLogout } from "@/features/auth/logout";
import { useMechanicProfile } from "@/entities/mechanic/profile";
import {
  MechanicConfirmModal,
  MechanicPhotoViewer,
  useMechanicPhotoViewer,
} from "@/features/mechanic/profile";
import {
  MechanicProfileAccountActions,
  MechanicProfileAvatar,
  MechanicProfileDocumentsCard,
  MechanicProfileInfoCard,
  MechanicProfileWorkStatsCard,
} from "@/widgets/mechanic/profile";
import styles from "./mechanic-profile-page.module.scss";

export function MechanicProfilePage() {
  const router = useRouter();
  const t = useTranslations("mechanicProfile");
  const tCommon = useTranslations("common");
  const { setHeader } = useMechanicAppHeader();
  const logout = useLogout();

  const { profile, loading, error, refetch } = useMechanicProfile();
  const { viewer, openPhoto, closePhoto } = useMechanicPhotoViewer();
  const [logoutOpen, setLogoutOpen] = useState(false);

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

  const handleLogout = useCallback(() => {
    setLogoutOpen(false);
    logout();
  }, [logout]);

  if (loading && !profile) {
    return (
      <div className={styles.container}>
        <div className={styles.scroll}>
          <div
            className={styles.skeleton}
            role="status"
            aria-busy
            aria-label={t("title")}
          >
            <div className={styles.skeletonHero}>
              <div
                className={`${styles.skeletonBone} ${styles.skeletonAvatar}`}
              />
              <div
                className={`${styles.skeletonBone} ${styles.skeletonLineLg}`}
              />
              <div
                className={`${styles.skeletonBone} ${styles.skeletonLineSm}`}
              />
            </div>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className={styles.skeletonCard}>
                <div
                  className={`${styles.skeletonBone} ${styles.skeletonRow} ${styles.skeletonRowShort}`}
                />
                <div
                  className={`${styles.skeletonBone} ${styles.skeletonRow}`}
                />
                <div
                  className={`${styles.skeletonBone} ${styles.skeletonRow}`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className={styles.container}>
        <div className={styles.state}>
          <p>{error ?? t("errors.failedToLoad")}</p>
          <button
            type="button"
            className={styles.retryBtn}
            onClick={refetch}
          >
            {t("retry")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.scroll}>
        <div className={styles.stack}>
          <div className={`${styles.rise} ${styles.d1}`}>
            <MechanicProfileAvatar
              selfieUrl={profile.documents.selfieUrl}
              fullName={profile.identity.fullName}
              phoneNumber={profile.contacts.phoneNumber}
              email={profile.contacts.email}
              rating={profile.rating}
              documentsVerified={profile.documents.documentsVerified}
              openPhotoAriaLabel={t("viewer.openPhoto")}
              onOpenSelfie={
                profile.documents.selfieUrl
                  ? () =>
                      openPhoto(
                        profile.documents.selfieUrl ?? "",
                        t("photoTitleSelfie"),
                      )
                  : undefined
              }
            />
          </div>

          <div className={`${styles.rise} ${styles.d2}`}>
            <MechanicProfileWorkStatsCard stats={profile.workStats} />
          </div>

          <div className={`${styles.rise} ${styles.d3}`}>
            <MechanicProfileInfoCard
              identity={profile.identity}
              contacts={profile.contacts}
              documents={profile.documents}
            />
          </div>

          <div className={`${styles.rise} ${styles.d4}`}>
            <MechanicProfileDocumentsCard
              documents={profile.documents}
              onOpenPhoto={openPhoto}
            />
          </div>

          <div className={`${styles.rise} ${styles.d5}`}>
            <MechanicProfileAccountActions
              onLogoutClick={() => setLogoutOpen(true)}
            />
          </div>
        </div>
      </div>

      <MechanicPhotoViewer
        open={viewer != null}
        url={viewer?.url ?? null}
        title={viewer?.title}
        onClose={closePhoto}
        closeAriaLabel={t("viewer.close")}
      />

      <MechanicConfirmModal
        open={logoutOpen}
        title={t("logoutConfirm.title")}
        message={t("logoutConfirm.message")}
        confirmLabel={t("logoutConfirm.confirm")}
        cancelLabel={t("logoutConfirm.cancel")}
        tone="danger"
        onCancel={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
      />
    </div>
  );
}
