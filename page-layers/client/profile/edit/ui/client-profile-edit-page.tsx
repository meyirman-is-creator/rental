"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { selectUser } from "@/entities/auth/session";
import { useAppSelector } from "@/shared/lib/hooks";
import {
  DocumentUploaderCard,
  pickCurrentUrl,
  useResubmitFlow,
} from "@/features/client/profile/edit";
import styles from "./client-profile-edit-page.module.scss";

const SUCCESS_REDIRECT_MS = 2000;

export function ClientProfileEditPage() {
  const router = useRouter();
  const t = useTranslations("clientProfile");
  const tCommon = useTranslations("common");
  const {
    loading,
    rejections,
    application,
    pending,
    error,
    isDone,
    upload,
  } = useResubmitFlow();

  // Пользователь берётся из Redux — тот же источник, что и в useResubmitFlow (useProfileData).
  const user = useAppSelector(selectUser);

  const { setHeader } = useClientAppHeader();

  useLayoutEffect(() => {
    setHeader({
      title: t("edit.title"),
      left: (
        <button
          type="button"
          className={styles.headerBackBtn}
          onClick={() => router.push("/client/profile")}
          aria-label={t("edit.back")}
        >
          <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
        </button>
      ),
      right: <ThemeToggle ariaLabel={tCommon("actions.themeToggle")} />,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, tCommon, setHeader, router]);

  // Success → авто-редирект на /client/profile через 2s.
  useEffect(() => {
    if (!isDone) return;
    const timer = window.setTimeout(() => {
      router.push("/client/profile");
    }, SUCCESS_REDIRECT_MS);
    return () => window.clearTimeout(timer);
  }, [isDone, router]);

  const handleUpload = useCallback(
    (documentKey: Parameters<typeof upload>[0]) => (file: File) => {
      void upload(documentKey, file);
    },
    [upload],
  );

  const isCitizenKz = user?.isCitizenKz ?? true;

  const generalReason = useMemo(
    () => user?.application?.reason ?? null,
    [user?.application?.reason],
  );

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>{t("edit.loading")}</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.container}>
        <div className={styles.errorText}>{t("errors.failedToLoad")}</div>
      </div>
    );
  }

  if (isDone) {
    return (
      <div className={styles.container}>
        <div className={styles.scroll}>
          <div className={styles.success}>
            <div className={styles.successIcon} aria-hidden>
              <CheckCircle2 size={32} strokeWidth={2} />
            </div>
            <p className={styles.successTitle}>{t("edit.success.title")}</p>
            <p className={styles.successMessage}>{t("edit.success.message")}</p>
            <button
              type="button"
              className={styles.successCta}
              onClick={() => router.push("/client/profile")}
            >
              {t("edit.success.cta")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.scroll}>
        <p className={styles.subtitle}>{t("edit.subtitle")}</p>

        {generalReason && (
          <div className={styles.reasonSummary}>
            {t("edit.reasonSummary", { reason: generalReason })}
          </div>
        )}

        {rejections.length === 0 ? (
          <div className={styles.emptyState}>{t("edit.empty")}</div>
        ) : (
          <>
            <div className={styles.counter}>
              {t("edit.remaining", { count: rejections.length })}
            </div>

            {error && (
              <div className={styles.errorInline} role="alert">
                {t("edit.uploadError")}
              </div>
            )}

            <div className={styles.list}>
              {rejections.map((r) => (
                <DocumentUploaderCard
                  key={r.document}
                  documentKey={r.document}
                  reasonCode={r.reasonCode}
                  comment={r.comment}
                  currentUrl={pickCurrentUrl(user, application, r.document)}
                  isCitizenKz={isCitizenKz}
                  pending={pending.has(r.document)}
                  onFilePicked={handleUpload(r.document)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

