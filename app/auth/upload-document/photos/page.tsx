"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdClose } from "react-icons/md";
import { DocumentPhotoStep, SelfieStep } from "@/widgets/auth/upload-document-photo/upload-document-steps";
import { ConfirmModal } from "@/features/auth/auth-upload-document-photo/confirm-modal";
import { UploadDocumentConsentDocViewer } from "@/features/auth/auth-upload-document/upload-document-consent-doc-viewer";
import { uploadFile, deleteFile } from "@/shared/api/storage-api";
import { uploadDocuments, getMe, getMyApplication } from "@/entities/auth";
import { FILE_KEY_TO_FIELD, FIELD_TO_FILE_KEY } from "@/entities/auth";
import type { DocumentUploadInput } from "@/entities/auth/model/types";
import styles from "./page.module.scss";

interface StepConfig {
  type: "document" | "selfie";
  fileKey: string;
  templateImage?: string;
  title: string;
  description: string;
  buttonText: string;
}

export default function UploadDocumentPhotoPage() {
  const t = useTranslations("authUploadDocumentPhoto");
  const router = useRouter();
  const searchParams = useSearchParams();
  const isCitizen = searchParams.get("citizen") === "true";

  const [currentStep, setCurrentStep] = useState(0);
  const [uploadedUrls, setUploadedUrls] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ fileKey: string; url: string } | null>(null);
  const [showPreviewConsentViewer, setShowPreviewConsentViewer] = useState(false);

  const steps: StepConfig[] = useMemo(() => {
    if (isCitizen) {
      return [
        { type: "document", fileKey: "id_front", templateImage: "/upload-document/id.png", title: t("rkStep1Title"), description: t("rkStep1Desc"), buttonText: t("takePhoto") },
        { type: "document", fileKey: "id_back", templateImage: "/upload-document/id-back.png", title: t("rkStep2Title"), description: t("rkStep2Desc"), buttonText: t("takePhoto") },
        { type: "document", fileKey: "drivers_license", templateImage: "/upload-document/car-id.png", title: t("rkStep3Title"), description: t("rkStep3Desc"), buttonText: t("takePhoto") },
        { type: "selfie", fileKey: "selfie_with_license", title: t("rkStep4Title"), description: t("rkStep4Desc"), buttonText: t("takeSelfie") },
        { type: "selfie", fileKey: "selfie", title: t("rkStep5Title"), description: t("rkStep5Desc"), buttonText: t("takeSelfie") },
      ];
    }
    return [
      { type: "document", fileKey: "passport", templateImage: "/upload-document/passport-template.svg", title: t("foreignStep1Title"), description: t("foreignStep1Desc"), buttonText: t("takePhoto") },
      { type: "selfie", fileKey: "selfie_with_passport", title: t("foreignStep2Title"), description: t("foreignStep2Desc"), buttonText: t("takeSelfie") },
      { type: "document", fileKey: "drivers_license", templateImage: "/upload-document/car-id.png", title: t("foreignStep3Title"), description: t("foreignStep3Desc"), buttonText: t("takePhoto") },
      { type: "selfie", fileKey: "selfie_with_license", title: t("foreignStep4Title"), description: t("foreignStep4Desc"), buttonText: t("takeSelfie") },
      { type: "selfie", fileKey: "selfie", title: t("foreignStep5Title"), description: t("foreignStep5Desc"), buttonText: t("takeSelfie") },
    ];
  }, [isCitizen, t]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [user, application] = await Promise.all([getMe(), getMyApplication().catch(() => null)]);
        if (cancelled) return;
        const urls: Record<string, string> = {};
        const src: Record<string, string | null> = {
          documentFrontUrl: user.documentFrontUrl,
          documentBackUrl: user.documentBackUrl,
          selfieUrl: user.selfieUrl,
          driversLicenseUrl: application?.driversLicenseUrl ?? null,
          selfieWithLicenseUrl: application?.selfieWithLicenseUrl ?? null,
        };
        for (const [field, value] of Object.entries(src)) {
          if (!value) continue;
          const keys = FIELD_TO_FILE_KEY[field as keyof typeof FIELD_TO_FILE_KEY];
          if (keys) {
            for (const fk of keys) {
              if (steps.some((s) => s.fileKey === fk)) {
                urls[fk] = value;
                break;
              }
            }
          }
        }
        if (!cancelled) setUploadedUrls(urls);
      } catch {
        /* silently fail — user can still take new photos */
      }
    })();
    return () => { cancelled = true; };
  }, [steps]);

  const handlePhotoTaken = useCallback(
    async (file: File) => {
      const step = steps[currentStep];
      const field = FILE_KEY_TO_FIELD[step.fileKey];
      if (!field) return;

      setUploading(true);
      setError(null);
      try {
        const result = await uploadFile(file, "documents");
        await uploadDocuments({ [field]: result.url } as DocumentUploadInput);
        setUploadedUrls((prev) => ({ ...prev, [step.fileKey]: result.url }));
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setUploading(false);
      }
    },
    [currentStep, steps],
  );

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteConfirm) return;
    const field = FILE_KEY_TO_FIELD[deleteConfirm.fileKey];
    if (!field) return;

    setDeleting(true);
    try {
      await deleteFile(deleteConfirm.url);
      await uploadDocuments({ [field]: null } as DocumentUploadInput);
      setUploadedUrls((prev) => {
        const next = { ...prev };
        delete next[deleteConfirm.fileKey];
        return next;
      });
      setDeleteConfirm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setDeleting(false);
    }
  }, [deleteConfirm]);

  const handleNext = useCallback(() => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
      setError(null);
    } else if (isCitizen) {
      router.push(`/auth/upload-document/certificates?citizen=${isCitizen}`);
    } else {
      router.push(`/auth/upload-document/finish?citizen=${isCitizen}`);
    }
  }, [currentStep, steps.length, isCitizen, router]);

  const handleBack = useCallback(() => {
    setError(null);
    if (currentStep > 0) setCurrentStep((prev) => prev - 1);
    else router.back();
  }, [currentStep, router]);

  const step = steps[currentStep];
  const currentUrl = uploadedUrls[step.fileKey];
  const progressPct = ((currentStep + 1) / steps.length) * 100;
  const allUploaded = steps.every((s) => !!uploadedUrls[s.fileKey]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.progress}>
          <div className={styles.progressBar} style={{ width: `${progressPct}%` }} />
        </div>
      </header>

      {error && (
        <div className={styles.errorBar} role="alert">
          <span>{error}</span>
          <button type="button" className={styles.errorClose} onClick={() => setError(null)}>
            <MdClose size={18} />
          </button>
        </div>
      )}

      {uploading && (
        <div className={styles.loadingBar}>
          <div className={styles.loadingBarInner} />
        </div>
      )}

      <div key={currentStep} className={styles.stepWrapper}>
        {currentUrl ? (
          <div className={styles.previewContainer}>
            <div className={styles.previewImageWrapper}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={currentUrl} alt={step.title} className={styles.previewImage} />
              <button
                type="button"
                className={styles.deleteBtn}
                onClick={() => setDeleteConfirm({ fileKey: step.fileKey, url: currentUrl })}
                aria-label={t("deletePhoto")}
              >
                <MdClose size={22} />
              </button>
            </div>
            <div className={styles.previewContent}>
              <h2 className={styles.previewTitle}>
                {currentStep + 1}. {step.title}
              </h2>
              <p className={styles.previewCheck}>{t("photoUploaded")}</p>
              <p className={styles.previewConsentBlock}>
                {t("previewConsentBeforeLink")}
                <button
                  type="button"
                  className={styles.previewConsentLink}
                  onClick={() => setShowPreviewConsentViewer(true)}
                >
                  {t("consentLink")}
                </button>
              </p>
            </div>
            <div className={styles.previewActions}>
              <button type="button" className={styles.backButton} onClick={handleBack}>
                {t("back")}
              </button>
              <button type="button" className={styles.nextButton} onClick={handleNext}>
                {currentStep < steps.length - 1 ? t("next") : t("finish")}
              </button>
            </div>
          </div>
        ) : step.type === "document" ? (
          <DocumentPhotoStep
            stepNumber={currentStep + 1}
            title={step.title}
            description={step.description}
            templateImage={step.templateImage!}
            buttonText={uploading ? t("uploading") : step.buttonText}
            onPhotoTaken={handlePhotoTaken}
            onBack={handleBack}
            backLabel={t("back")}
            consentBeforeLink={t("consentBeforeLink")}
            consentLink={t("consentLink")}
            consentDocTitle={t("consentDocTitle")}
            documentNote={t("documentNote")}
          />
        ) : (
          <SelfieStep
            stepNumber={currentStep + 1}
            title={step.title}
            description={step.description}
            buttonText={uploading ? t("uploading") : step.buttonText}
            onPhotoTaken={handlePhotoTaken}
            onBack={handleBack}
            backLabel={t("back")}
            consentBeforeLink={t("consentBeforeLink")}
            consentLink={t("consentLink")}
            consentDocTitle={t("consentDocTitle")}
          />
        )}
      </div>

      {allUploaded && !currentUrl && (
        <div className={styles.finishBar}>
          <button
            type="button"
            className={styles.finishButton}
            onClick={() => router.push(`/auth/upload-document/certificatesRequired?citizen=${isCitizen}`)}
          >
            {t("finish")}
          </button>
        </div>
      )}

      {showPreviewConsentViewer && (
        <UploadDocumentConsentDocViewer
          title={t("consentDocTitle")}
          onClose={() => setShowPreviewConsentViewer(false)}
        />
      )}
      {deleteConfirm && (
        <ConfirmModal
          title={t("deleteConfirmTitle")}
          message={t("deleteConfirmMessage")}
          confirmLabel={t("deleteConfirmYes")}
          cancelLabel={t("deleteConfirmNo")}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteConfirm(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
