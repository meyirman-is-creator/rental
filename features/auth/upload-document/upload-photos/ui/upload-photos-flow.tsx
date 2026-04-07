"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdClose } from "react-icons/md";
import { DocumentPhotoStep, SelfieStep, PdfUploadStep } from "@/widgets/auth/upload-document/upload-document-photo/upload-document-steps";
import { ConfirmModal } from "@/widgets/auth/upload-document/confirm-modal";
import { UploadDocumentConsentDocViewer } from "@/features/auth/upload-document/consent-doc-viewer";
import { uploadFile, deleteFile } from "@/shared/api/storage-api";
import { compressImage } from "@/shared/utils/compressImage";
import { uploadDocuments, getMe, getMyApplication, saveMeCache, updateMeCachePartial, getMeCache } from "@/entities/auth";
import { FILE_KEY_TO_FIELD, FIELD_TO_FILE_KEY } from "@/entities/auth";
import type { DocumentUploadInput } from "@/entities/auth/model/types";
import { getStepsForCitizenship, type DocumentMode } from "../model/steps-config";
import { DocumentModeSelector } from "./document-mode-selector";
import { PdfInlinePreview } from "./pdf-inline-preview";
import styles from "./upload-photos-flow.module.scss";

const FIELD_TO_PARAM: Record<string, string> = {
  documentFrontUrl: "documentFrontUrl",
  documentBackUrl: "documentBackUrl",
  selfieUrl: "selfieUrl",
  driversLicenseUrl: "driversLicenseUrl",
};

type FlowStep = {
  type: "document" | "selfie" | "pdf";
  fileKey: string;
  templateImage?: string;
  title: string;
  description: string;
  buttonText: string;
  stencilType?: "selfie" | "selfieWithDocument";
};

export function UploadPhotosFlow() {
  const t = useTranslations("authUploadDocumentPhoto");
  const router = useRouter();
  const searchParams = useSearchParams();
  const isCitizen = searchParams.get("citizen") === "true";

  const kzMode = useMemo((): DocumentMode | null => {
    if (!isCitizen) return null;
    const m = searchParams.get("mode");
    if (m === "electronic" || m === "photo") return m;
    return null;
  }, [isCitizen, searchParams]);

  const showModeSelector = isCitizen && kzMode === null;

  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ fileKey: string; url: string } | null>(null);
  const [showPreviewConsentViewer, setShowPreviewConsentViewer] = useState(false);

  const stepConfigs = useMemo(() => getStepsForCitizenship(isCitizen, kzMode), [isCitizen, kzMode]);

  const steps: FlowStep[] = useMemo(
    () =>
      stepConfigs.map((cfg) => ({
        type: cfg.type,
        fileKey: cfg.fileKey,
        templateImage: cfg.templateImage,
        title: t(cfg.titleKey),
        description: t(cfg.descriptionKey),
        buttonText: t(cfg.buttonTextKey),
        stencilType: cfg.stencilType,
      })),
    [stepConfigs, t]
  );

  useEffect(() => {
    if (!isCitizen) return;
    const inUrl = searchParams.get("mode");
    if (inUrl === "electronic" || inUrl === "photo") return;
    const fromCache = getMeCache()?.kzDocumentsUploadMode;
    if (fromCache === "electronic" || fromCache === "photo") {
      const params = new URLSearchParams(searchParams.toString());
      params.set("mode", fromCache);
      if (!params.get("step")) params.set("step", "0");
      router.replace(`/auth/upload-document/photos?${params.toString()}`, { scroll: false });
    }
  }, [isCitizen, searchParams, router]);

  const initialUrls = useMemo(() => {
    const getParam = (k: string) => searchParams.get(k) ?? "";
    const src: Record<string, string | null> = {
      documentFrontUrl: getParam("documentFrontUrl") || null,
      documentBackUrl: getParam("documentBackUrl") || null,
      selfieUrl: getParam("selfieUrl") || null,
      driversLicenseUrl: getParam("driversLicenseUrl") || null,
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

  const [currentStep, setCurrentStep] = useState(0);
  const [uploadedUrls, setUploadedUrls] = useState<Record<string, string>>(initialUrls);

  useEffect(() => {
    setUploadedUrls((prev) => ({ ...prev, ...initialUrls }));
  }, [initialUrls]);

  useEffect(() => {
    if (steps.length === 0) return;
    const stepParam = parseInt(searchParams.get("step") ?? "0", 10);
    const max = steps.length - 1;
    const next = Number.isNaN(stepParam) || stepParam < 0 ? 0 : Math.min(stepParam, max);
    setCurrentStep(next);
  }, [searchParams, steps.length]);

  const handleModeSelect = useCallback(
    (mode: DocumentMode) => {
      updateMeCachePartial({ kzDocumentsUploadMode: mode });
      const params = new URLSearchParams(searchParams.toString());
      params.set("mode", mode);
      params.set("step", "0");
      router.replace(`/auth/upload-document/photos?${params.toString()}`, { scroll: false });
    },
    [router, searchParams, updateMeCachePartial]
  );

  const informationsHref = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("step");
    params.delete("documentFrontUrl");
    params.delete("documentBackUrl");
    params.delete("selfieUrl");
    params.delete("driversLicenseUrl");
    params.delete("psychNeurologyCertificateUrl");
    params.delete("pensionContributionsCertificateUrl");
    return `/auth/upload-document/informations?${params.toString()}`;
  }, [searchParams]);

  const handleFileUploaded = useCallback(
    async (file: File) => {
      const step = steps[currentStep];
      if (!step) return;
      const field = FILE_KEY_TO_FIELD[step.fileKey];
      if (!field) return;

      if (step.type === "pdf") {
        const ok =
          file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
        if (!ok) {
          setError(t("pdfOnlyError"));
          return;
        }
      }

      setUploading(true);
      setError(null);
      try {
        const isPdf = step.type === "pdf";
        const toUpload = isPdf ? file : await compressImage(file);
        const result = await uploadFile(toUpload, "documents");
        await uploadDocuments({ [field]: result.url } as DocumentUploadInput);
        const nextUrls = { ...uploadedUrls, [step.fileKey]: result.url };
        setUploadedUrls(nextUrls);

        const allPhotosDone = steps.every((s) =>
          !!(s.fileKey === step.fileKey ? result.url : nextUrls[s.fileKey])
        );
        const cacheUpdate: Record<string, unknown> = {
          isPhotosUploaded: allPhotosDone,
          photosStep: currentStep,
        };
        if (field === "documentFrontUrl") cacheUpdate.documentFrontUrl = result.url;
        if (field === "documentBackUrl") cacheUpdate.documentBackUrl = result.url;
        if (field === "selfieUrl") cacheUpdate.selfieUrl = result.url;
        if (field === "driversLicenseUrl") cacheUpdate.driversLicenseUrl = result.url;
        updateMeCachePartial(cacheUpdate);

        const params = new URLSearchParams(searchParams.toString());
        params.set("step", String(currentStep));
        if (field === "documentFrontUrl") params.set("documentFrontUrl", result.url);
        if (field === "documentBackUrl") params.set("documentBackUrl", result.url);
        if (field === "selfieUrl") params.set("selfieUrl", result.url);
        if (field === "driversLicenseUrl") params.set("driversLicenseUrl", result.url);
        router.replace(`/auth/upload-document/photos?${params.toString()}`, { scroll: false });
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setUploading(false);
      }
    },
    [currentStep, steps, searchParams, router, uploadedUrls, t]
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

  const syncCacheBeforeFinish = useCallback(async () => {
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
  }, []);

  const pushFinish = useCallback(async () => {
    await syncCacheBeforeFinish();
    const q = new URLSearchParams();
    q.set("citizen", String(isCitizen));
    if (isCitizen && kzMode) q.set("mode", kzMode);
    router.push(`/auth/upload-document/finish?${q.toString()}`);
  }, [syncCacheBeforeFinish, router, isCitizen, kzMode]);

  const handleNext = useCallback(async () => {
    if (currentStep < steps.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep((prev) => prev + 1);
      setError(null);
      const params = new URLSearchParams(searchParams.toString());
      params.set("step", String(nextStep));
      router.replace(`/auth/upload-document/photos?${params.toString()}`, { scroll: false });
    } else {
      await pushFinish();
    }
  }, [currentStep, steps.length, searchParams, router, pushFinish]);

  const handleBack = useCallback(() => {
    setError(null);
    if (currentStep > 0) {
      const prevStep = currentStep - 1;
      setCurrentStep((prev) => prev - 1);
      const params = new URLSearchParams(searchParams.toString());
      params.set("step", String(prevStep));
      router.replace(`/auth/upload-document/photos?${params.toString()}`, { scroll: false });
    } else if (isCitizen && kzMode) {
      updateMeCachePartial({ kzDocumentsUploadMode: null });
      const params = new URLSearchParams(searchParams.toString());
      params.delete("mode");
      params.delete("step");
      router.replace(`/auth/upload-document/photos?${params.toString()}`, { scroll: false });
    } else {
      router.push(informationsHref());
    }
  }, [currentStep, router, informationsHref, searchParams, isCitizen, kzMode, updateMeCachePartial]);

  if (showModeSelector) {
    return (
      <DocumentModeSelector
        onSelect={handleModeSelect}
        onBack={() => router.push(informationsHref())}
      />
    );
  }

  const step = steps[currentStep];
  const currentUrl = step ? uploadedUrls[step.fileKey] : undefined;
  const progressPct = steps.length > 0 ? ((currentStep + 1) / steps.length) * 100 : 0;
  const allUploaded = steps.length > 0 && steps.every((s) => !!uploadedUrls[s.fileKey]);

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

      {step && (
        <div key={currentStep} className={styles.stepWrapper}>
          {currentUrl ? (
            <div className={styles.previewContainer}>
              <div className={styles.previewImageWrapper}>
                {step.type === "pdf" ? (
                  <div className={styles.pdfPreview}>
                    <PdfInlinePreview
                      url={currentUrl}
                      errorMessage={t("pdfPreviewError")}
                      openInNewTabLabel={t("openPdf")}
                    />
                  </div>
                ) : (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={currentUrl} alt={step.title} className={styles.previewImage} />
                  </>
                )}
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
                <p className={styles.previewCheck}>
                  {step.type === "pdf" ? t("pdfUploaded") : t("photoUploaded")}
                </p>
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
          ) : step.type === "pdf" ? (
            <PdfUploadStep
              stepNumber={currentStep + 1}
              title={step.title}
              description={step.description}
              buttonText={uploading ? t("uploading") : step.buttonText}
              onFileSelected={handleFileUploaded}
              onBack={handleBack}
              backLabel={t("back")}
              consentBeforeLink={t("consentBeforeLink")}
              consentLink={t("consentLink")}
              consentDocTitle={t("consentDocTitle")}
            />
          ) : step.type === "document" ? (
            <DocumentPhotoStep
              stepNumber={currentStep + 1}
              title={step.title}
              description={step.description}
              templateImage={step.templateImage!}
              buttonText={uploading ? t("uploading") : step.buttonText}
              onPhotoTaken={handleFileUploaded}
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
              onPhotoTaken={handleFileUploaded}
              onBack={handleBack}
              backLabel={t("back")}
              consentBeforeLink={t("consentBeforeLink")}
              consentLink={t("consentLink")}
              consentDocTitle={t("consentDocTitle")}
              stencilType={step.stencilType ?? "selfie"}
            />
          )}
        </div>
      )}

      {allUploaded && !currentUrl && (
        <div className={styles.finishBar}>
          <button type="button" className={styles.finishButton} onClick={pushFinish}>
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
