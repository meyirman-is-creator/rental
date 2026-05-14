"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { AlertCircle } from "lucide-react";
import type { Application, User } from "@/entities/auth/me";
import { formatDateDisplay, isDatePassed } from "@/shared/lib/format-date";
import { DocThumb } from "./doc-thumb";
import styles from "./documents-section.module.scss";

export interface DocumentsSectionProps {
  user: User;
  application: Application | null;
  /** Открыть фото на весь экран (url, заголовок в шапке просмотрщика) */
  onOpenPhoto?: (url: string, title: string) => void;
}

export function DocumentsSection({ user, application, onOpenPhoto }: DocumentsSectionProps) {
  const t = useTranslations("clientProfile");
  const openLabel = t("viewer.openPhoto");

  const driversLicenseUrl = application?.driversLicenseUrl ?? null;
  const idCardExpiry = application?.idCardExpiry ?? null;
  const licenseExpiry = user.driversLicenseExpiry ?? null;

  const idUploadedCount = [user.documentFrontUrl, user.documentBackUrl].filter(Boolean).length;
  const selfieUploadedCount = user.selfieUrl ? 1 : 0;
  const licenseUploadedCount = driversLicenseUrl ? 1 : 0;

  const idTotal = user.isCitizenKz === false ? 1 : 2;

  return (
    <div className={styles.stack}>
      <h2 className={styles.sectionTitle}>{t("documents.sectionTitle")}</h2>

      <section className={styles.docCard}>
        <div className={styles.docHeader}>
          <span className={styles.docTitle}>
            {user.isCitizenKz === false
              ? t("documents.passport")
              : t("documents.idCard")}
          </span>
          <span className={styles.docCounter}>
            {t("documents.uploaded", {
              current: idUploadedCount,
              total: idTotal,
            })}
          </span>
        </div>
        <div className={styles.docThumbs}>
          <DocThumb
            url={user.documentFrontUrl}
            onOpenClick={
              user.documentFrontUrl && onOpenPhoto
                ? () =>
                    onOpenPhoto(
                      user.documentFrontUrl!,
                      t(
                        user.isCitizenKz === false
                          ? "photoTitlePassportDoc"
                          : "photoTitleIdFront",
                      ),
                    )
                : undefined
            }
            openPhotoAriaLabel={openLabel}
          />
          {user.isCitizenKz !== false && (
            <DocThumb
              url={user.documentBackUrl}
              onOpenClick={
                user.documentBackUrl && onOpenPhoto
                  ? () => onOpenPhoto(user.documentBackUrl!, t("photoTitleIdBack"))
                  : undefined
              }
              openPhotoAriaLabel={openLabel}
            />
          )}
        </div>
        {idCardExpiry && (
          <div
            className={`${styles.expiryRow} ${
              isDatePassed(idCardExpiry) ? styles.expiryRowDanger : ""
            }`}
          >
            <AlertCircle size={14} strokeWidth={1.8} />
            <span>
              {isDatePassed(idCardExpiry)
                ? t("documents.expired", { date: formatDateDisplay(idCardExpiry) })
                : t("documents.validUntil", { date: formatDateDisplay(idCardExpiry) })}
            </span>
          </div>
        )}
      </section>

      <section className={styles.docCard}>
        <div className={styles.docHeader}>
          <span className={styles.docTitle}>{t("documents.driversLicense")}</span>
          <span className={styles.docCounter}>
            {t("documents.uploaded", { current: licenseUploadedCount, total: 1 })}
          </span>
        </div>
        <div className={styles.docThumbs}>
          <DocThumb
            url={driversLicenseUrl}
            onOpenClick={
              driversLicenseUrl && onOpenPhoto
                ? () => onOpenPhoto(driversLicenseUrl, t("photoTitleDriversLicense"))
                : undefined
            }
            openPhotoAriaLabel={openLabel}
          />
        </div>
        {licenseExpiry && (
          <div
            className={`${styles.expiryRow} ${
              isDatePassed(licenseExpiry) ? styles.expiryRowDanger : ""
            }`}
          >
            <AlertCircle size={14} strokeWidth={1.8} />
            <span>
              {isDatePassed(licenseExpiry)
                ? t("documents.expired", { date: formatDateDisplay(licenseExpiry) })
                : t("documents.validUntil", { date: formatDateDisplay(licenseExpiry) })}
            </span>
          </div>
        )}
      </section>

      <section className={styles.docCard}>
        <div className={styles.docHeader}>
          <span className={styles.docTitle}>{t("documents.selfie")}</span>
          <span className={styles.docCounter}>
            {t("documents.uploaded", { current: selfieUploadedCount, total: 1 })}
          </span>
        </div>
        <div className={styles.docThumbs}>
          <DocThumb
            url={user.selfieUrl}
            small
            onOpenClick={
              user.selfieUrl && onOpenPhoto
                ? () => onOpenPhoto(user.selfieUrl!, t("photoTitleSelfie"))
                : undefined
            }
            openPhotoAriaLabel={openLabel}
          />
        </div>
      </section>
    </div>
  );
}
