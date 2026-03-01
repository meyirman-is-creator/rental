"use client";

import React, { useState, useCallback, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdClose } from "react-icons/md";
import { DocumentPhotoStep, SelfieStep } from "@/widgets/auth/upload-document-photo/upload-document-steps";
import { ConfirmModal } from "@/features/auth/auth-upload-document-photo/confirm-modal";
import { UploadDocumentConsentDocViewer } from "@/features/auth/auth-upload-document/upload-document-consent-doc-viewer";
import { uploadFile, deleteFile } from "@/shared/api/storage-api";
import { compressImage } from "@/shared/utils/compressImage";
import { uploadDocuments, getMe, getMyApplication, saveMeCache, updateMeCachePartial } from "@/entities/auth";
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
  /** For selfie steps: "selfieWithDocument" when holding document, "selfie" for face only. */
  stencilType?: "selfie" | "selfieWithDocument";
}

const FIELD_TO_PARAM: Record<string, string> = {
  documentFrontUrl: "documentFrontUrl",
  documentBackUrl: "documentBackUrl",
  selfieUrl: "selfieUrl",
  driversLicenseUrl: "driversLicenseUrl",
  selfieWithLicenseUrl: "selfieWithLicenseUrl",
};

function PhotosPageContent() {
  const t = useTranslations("authUploadDocumentPhoto");
  const router = useRouter();
  const searchParams = useSearchParams();
  const isCitizen = searchParams.get("citizen") === "true";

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
        { type: "selfie", fileKey: "selfie_with_license", stencilType: "selfieWithDocument", title: t("rkStep4Title"), description: t("rkStep4Desc"), buttonText: t("takeSelfie") },
        { type: "selfie", fileKey: "selfie", stencilType: "selfie", title: t("rkStep5Title"), description: t("rkStep5Desc"), buttonText: t("takeSelfie") },
      ];
    }
    return [
      { type: "document", fileKey: "passport", templateImage: "/upload-document/passport-template.svg", title: t("foreignStep1Title"), description: t("foreignStep1Desc"), buttonText: t("takePhoto") },
      { type: "selfie", fileKey: "selfie_with_passport", stencilType: "selfieWithDocument", title: t("foreignStep2Title"), description: t("foreignStep2Desc"), buttonText: t("takeSelfie") },
      { type: "document", fileKey: "drivers_license", templateImage: "/upload-document/car-id.png", title: t("foreignStep3Title"), description: t("foreignStep3Desc"), buttonText: t("takePhoto") },
      { type: "selfie", fileKey: "selfie_with_license", stencilType: "selfieWithDocument", title: t("foreignStep4Title"), description: t("foreignStep4Desc"), buttonText: t("takeSelfie") },
      { type: "selfie", fileKey: "selfie", stencilType: "selfie", title: t("foreignStep5Title"), description: t("foreignStep5Desc"), buttonText: t("takeSelfie") },
    ];
  }, [isCitizen, t]);

  const initialUrls = useMemo(() => {
    const getParam = (k: string) => searchParams.get(k) ?? "";
    const src: Record<string, string | null> = {
      documentFrontUrl: getParam("documentFrontUrl") || null,
      documentBackUrl: getParam("documentBackUrl") || null,
      selfieUrl: getParam("selfieUrl") || null,
      driversLicenseUrl: getParam("driversLicenseUrl") || null,
      selfieWithLicenseUrl: getParam("selfieWithLicenseUrl") || null,
    };
    const urls: Record<string, string> = {};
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
    return urls;
  }, [searchParams, steps]);

  const stepParam = parseInt(searchParams.get("step") ?? "0", 10);
  const initialStep = Number.isNaN(stepParam) || stepParam < 0 ? 0 : Math.min(stepParam, steps.length - 1);

  const [currentStep, setCurrentStep] = useState(initialStep);
  const [uploadedUrls, setUploadedUrls] = useState<Record<string, string>>(initialUrls);

  const handlePhotoTaken = useCallback(
    async (file: File) => {
      const step = steps[currentStep];
      const field = FILE_KEY_TO_FIELD[step.fileKey];
      if (!field) return;

      setUploading(true);
      setError(null);
      try {
        const compressed = await compressImage(file);
        const result = await uploadFile(compressed, "documents");
        await uploadDocuments({ [field]: result.url } as DocumentUploadInput);
        const nextUrls = { ...uploadedUrls, [step.fileKey]: result.url };
        setUploadedUrls(nextUrls);

        const allPhotosDone = steps.every((s) => !!(s.fileKey === step.fileKey ? result.url : nextUrls[s.fileKey]));
        const cacheUpdate: Record<string, unknown> = {
          isPhotosUploaded: allPhotosDone,
          photosStep: currentStep,
        };
        if (field === "documentFrontUrl") cacheUpdate.documentFrontUrl = result.url;
        if (field === "documentBackUrl") cacheUpdate.documentBackUrl = result.url;
        if (field === "selfieUrl") cacheUpdate.selfieUrl = result.url;
        if (field === "driversLicenseUrl") cacheUpdate.driversLicenseUrl = result.url;
        if (field === "selfieWithLicenseUrl") cacheUpdate.selfieWithLicenseUrl = result.url;
        updateMeCachePartial(cacheUpdate);

        const params = new URLSearchParams(searchParams.toString());
        params.set("step", String(currentStep));
        if (field === "documentFrontUrl") params.set("documentFrontUrl", result.url);
        if (field === "documentBackUrl") params.set("documentBackUrl", result.url);
        if (field === "selfieUrl") params.set("selfieUrl", result.url);
        if (field === "driversLicenseUrl") params.set("driversLicenseUrl", result.url);
        if (field === "selfieWithLicenseUrl") params.set("selfieWithLicenseUrl", result.url);
        router.replace(`/auth/upload-document/photos?${params.toString()}`, { scroll: false });
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setUploading(false);
      }
    },
    [currentStep, steps, searchParams, router, uploadedUrls],
  );

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteConfirm) return;
    const field = FILE_KEY_TO_FIELD[deleteConfirm.fileKey];
    if (!field) return;

    setDeleting(true);
    try {
      await deleteFile(deleteConfirm.url);
      await uploadDocuments({ [field]: null } as DocumentUploadInput);
      const nextUrls = { ...uploadedUrls };
      delete nextUrls[deleteConfirm.fileKey];
      setUploadedUrls(nextUrls);
      setDeleteConfirm(null);

      const deleteCacheUpdate: Record<string, unknown> = { isPhotosUploaded: false };
      if (field === "documentFrontUrl") deleteCacheUpdate.documentFrontUrl = null;
      if (field === "documentBackUrl") deleteCacheUpdate.documentBackUrl = null;
      if (field === "selfieUrl") deleteCacheUpdate.selfieUrl = null;
      if (field === "driversLicenseUrl") deleteCacheUpdate.driversLicenseUrl = null;
      if (field === "selfieWithLicenseUrl") deleteCacheUpdate.selfieWithLicenseUrl = null;
      updateMeCachePartial(deleteCacheUpdate);

      const stepIdx = steps.findIndex((s) => s.fileKey === deleteConfirm.fileKey);
      const params = new URLSearchParams(searchParams.toString());
      const paramKey = FIELD_TO_PARAM[field];
      if (paramKey) params.delete(paramKey);
      params.set("step", String(stepIdx >= 0 ? stepIdx : 0));
      router.replace(`/auth/upload-document/photos?${params.toString()}`, { scroll: false });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setDeleting(false);
    }
  }, [deleteConfirm, searchParams, router, uploadedUrls, steps]);

  const buildCertificatesUrl = useCallback(async () => {
    const [me, app] = await Promise.all([getMe(), getMyApplication().catch(() => null)]);
    saveMeCache({
      id: me.id,
      isEmailVerified: me.isEmailVerified,
      isDocumentsUploaded: me.isDocumentsUploaded,
      isInformationsFilled: me.isInformationsFilled,
      isCitizenKz: me.isCitizenKz,
      isContractsSigned: me.isContractsSigned,
      isPhotosUploaded: me.isPhotosUploaded,
      isCertificatesUploaded: me.isCertificatesUploaded,
      email: me.email,
      role: me.role,
      firstName: me.firstName,
      lastName: me.lastName,
      patronymic: me.middleName,
      iin: app?.iin ?? me.iin,
      passportNumber: me.passportNumber,
      birthDate: me.birthDate,
      driverLicenseExpiry: me.driversLicenseExpiry,
      idCardExpiry: app?.idCardExpiry ?? null,
      passportExpiry: app?.idCardExpiry ?? null,
      documentFrontUrl: me.documentFrontUrl,
      documentBackUrl: me.documentBackUrl,
      selfieUrl: me.selfieUrl,
      driversLicenseUrl: app?.driversLicenseUrl ?? null,
      selfieWithLicenseUrl: app?.selfieWithLicenseUrl ?? null,
      psychNeurologyCertificateUrl: app?.psychNeurologyCertificateUrl ?? null,
      pensionContributionsCertificateUrl: app?.pensionContributionsCertificateUrl ?? null,
    });
    const params = new URLSearchParams(searchParams.toString());
    params.set("citizen", String(isCitizen));
    if (app?.psychNeurologyCertificateUrl) params.set("psychNeurologyCertificateUrl", app.psychNeurologyCertificateUrl);
    if (app?.pensionContributionsCertificateUrl) params.set("pensionContributionsCertificateUrl", app.pensionContributionsCertificateUrl);
    return `/auth/upload-document/certificates?${params.toString()}`;
  }, [searchParams, isCitizen]);

  const handleNext = useCallback(async () => {
    if (currentStep < steps.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep((prev) => prev + 1);
      setError(null);
      const params = new URLSearchParams(searchParams.toString());
      params.set("step", String(nextStep));
      router.replace(`/auth/upload-document/photos?${params.toString()}`, { scroll: false });
    } else if (isCitizen) {
      const url = await buildCertificatesUrl();
      router.push(url);
    } else {
      router.push(`/auth/upload-document/finish?citizen=${isCitizen}`);
    }
  }, [currentStep, steps.length, isCitizen, router, buildCertificatesUrl, searchParams]);

  const informationsHref = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("step");
    params.delete("documentFrontUrl");
    params.delete("documentBackUrl");
    params.delete("selfieUrl");
    params.delete("driversLicenseUrl");
    params.delete("selfieWithLicenseUrl");
    params.delete("psychNeurologyCertificateUrl");
    params.delete("pensionContributionsCertificateUrl");
    return `/auth/upload-document/informations?${params.toString()}`;
  }, [searchParams]);

  const handleBack = useCallback(() => {
    setError(null);
    if (currentStep > 0) {
      const prevStep = currentStep - 1;
      setCurrentStep((prev) => prev - 1);
      const params = new URLSearchParams(searchParams.toString());
      params.set("step", String(prevStep));
      router.replace(`/auth/upload-document/photos?${params.toString()}`, { scroll: false });
    } else {
      router.push(informationsHref());
    }
  }, [currentStep, router, informationsHref, searchParams]);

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
            stencilType={step.stencilType ?? "selfie"}
          />
        )}
      </div>

      {allUploaded && !currentUrl && (
        <div className={styles.finishBar}>
          <button
            type="button"
            className={styles.finishButton}
            onClick={async () => {
              const url = await buildCertificatesUrl();
              router.push(url);
            }}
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

export default function UploadDocumentPhotoPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.container}>
          <header className={styles.header}>
            <div className={styles.progress}>
              <div className={styles.progressBar} style={{ width: "20%" }} />
            </div>
          </header>
          <div className={styles.loadingBar}>
            <div className={styles.loadingBarInner} />
          </div>
        </div>
      }
    >
      <PhotosPageContent />
    </Suspense>
  );
}
