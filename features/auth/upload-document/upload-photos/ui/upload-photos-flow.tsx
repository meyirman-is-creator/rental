"use client";

import React, { useState, useCallback, useMemo, useEffect, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { DocumentPhotoStep, SelfieStep, PdfUploadStep } from "@/widgets/auth/upload-document/upload-document-photo/upload-document-steps";
import { ConfirmModal } from "@/widgets/auth/upload-document/confirm-modal";
import { UploadDocumentConsentDocViewer } from "@/features/auth/upload-document/consent-doc-viewer";
import { compressImage } from "@/shared/utils/compressImage";
import { getImageUrl } from "@/shared/utils/imageUtils";
import {
  patchUploadDocumentFiles,
  uploadDocuments,
  FILE_KEY_TO_FIELD,
  FIELD_TO_FILE_KEY,
  FILE_KEY_TO_API_FORM,
} from "@/entities/auth/kyc";
import type {
  DocumentUploadInput,
  KycUploadFormField,
} from "@/entities/auth/kyc";
import { getMe, getMyApplication } from "@/entities/auth/me";
import {
  saveMeCache,
  updateMeCachePartial,
  getMeCache,
} from "@/entities/auth/session";
import type { User, Application } from "@/entities/auth/me";
import { getStepsForCitizenship, type DocumentMode } from "../model/steps-config";
import { DocumentModeSelector } from "./document-mode-selector";
import { PdfInlinePreview } from "./pdf-inline-preview";
import styles from "./upload-photos-flow.module.scss";

type FlowStep = {
  type: "document" | "selfie" | "pdf";
  fileKey: string;
  templateImage?: string;
  title: string;
  description: string;
  buttonText: string;
  stencilType?: "selfie" | "selfieWithDocument";
};

function pickDocumentUrlFromProfile(
  field: keyof DocumentUploadInput,
  me: User,
  app: Application | null,
): string | null {
  switch (field) {
    case "documentFrontUrl":
      return me.documentFrontUrl;
    case "documentBackUrl":
      return me.documentBackUrl;
    case "selfieUrl":
      return me.selfieUrl;
    case "driversLicenseUrl":
      return app?.driversLicenseUrl ?? null;
    case "selfieWithLicenseUrl":
      return app?.selfieWithLicenseUrl ?? null;
    case "psychNeurologyCertificateUrl":
      return app?.psychNeurologyCertificateUrl ?? null;
    case "pensionContributionsCertificateUrl":
      return app?.pensionContributionsCertificateUrl ?? null;
    default:
      return null;
  }
}

interface UploadPhotosFlowProps {
  topSlot?: ReactNode;
}

export function UploadPhotosFlow({ topSlot }: UploadPhotosFlowProps = {}) {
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

  const buildPhotosParams = useCallback(
    (step: number) => {
      const p = new URLSearchParams(searchParams.toString());
      p.set("citizen", String(isCitizen));
      const mode =
        kzMode ??
        (() => {
          const c = getMeCache()?.kzDocumentsUploadMode;
          return c === "electronic" || c === "photo" ? c : null;
        })();
      if (mode) p.set("mode", mode);
      p.set("step", String(step));
      return p;
    },
    [isCitizen, kzMode, searchParams]
  );

  useEffect(() => {
    if (!isCitizen) return;
    const inUrl = searchParams.get("mode");
    if (inUrl === "electronic" || inUrl === "photo") return;
    const fromCache = getMeCache()?.kzDocumentsUploadMode;
    if (fromCache === "electronic" || fromCache === "photo") {
      const params = new URLSearchParams(searchParams.toString());
      params.set("mode", fromCache);
      params.set("step", "0");
      router.replace(`/auth/upload-document/photos?${params.toString()}`, { scroll: false });
    }
  }, [isCitizen, searchParams, router]);

  const initialUrls = useMemo(() => {
    const cache = getMeCache();
    const getParam = (k: string) => searchParams.get(k) ?? "";
    const src: Record<string, string | null> = {
      documentFrontUrl: getParam("documentFrontUrl") || cache?.documentFrontUrl || null,
      documentBackUrl: getParam("documentBackUrl") || cache?.documentBackUrl || null,
      selfieUrl: getParam("selfieUrl") || cache?.selfieUrl || null,
      driversLicenseUrl: getParam("driversLicenseUrl") || cache?.driversLicenseUrl || null,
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
  // Локальные object-URL для мгновенного превью (серверный WebP генерится асинхронно Celery и поначалу 404)
  const [localPreviews, setLocalPreviews] = useState<Record<string, string>>({});

  useEffect(() => {
    setUploadedUrls((prev) => ({ ...prev, ...initialUrls }));
  }, [initialUrls]);

  useEffect(() => {
    return () => {
      for (const url of Object.values(localPreviews)) {
        try {
          URL.revokeObjectURL(url);
        } catch {
          /* noop */
        }
      }
    };
  }, [localPreviews]);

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
      if (!step || steps.length === 0) {
        setError("Нет шагов загрузки. Выберите режим документов или обновите страницу.");
        return;
      }
      const field = FILE_KEY_TO_FIELD[step.fileKey];
      if (!field) {
        setError("Неизвестный тип документа для этого шага.");
        return;
      }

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
        const apiFormKey = FILE_KEY_TO_API_FORM[step.fileKey];
        if (!apiFormKey) {
          setError("Неизвестный тип шага загрузки");
          return;
        }

        const localBlobUrl = !isPdf ? URL.createObjectURL(toUpload) : null;
        if (localBlobUrl) {
          setLocalPreviews((prev) => {
            const old = prev[step.fileKey];
            if (old) {
              try {
                URL.revokeObjectURL(old);
              } catch {
                /* noop */
              }
            }
            return { ...prev, [step.fileKey]: localBlobUrl };
          });
        }

        await patchUploadDocumentFiles(
          { [apiFormKey]: toUpload } as Partial<Record<KycUploadFormField, File>>,
          { overwrite: true },
        );
        const [me, app] = await Promise.all([getMe(), getMyApplication()]);
        const newUrl = pickDocumentUrlFromProfile(field, me, app);
        if (!newUrl) {
          throw new Error(
            "Документ сохранён, но не удалось получить ссылку. Обновите страницу или попробуйте снова.",
          );
        }
        const nextUrls = { ...uploadedUrls, [step.fileKey]: newUrl };
        setUploadedUrls(nextUrls);

        const allPhotosDone = steps.every((s) =>
          !!(s.fileKey === step.fileKey ? newUrl : nextUrls[s.fileKey])
        );
        const cacheUpdate: Record<string, unknown> = {
          isPhotosUploaded: allPhotosDone,
          photosStep: currentStep,
        };
        if (field === "documentFrontUrl") cacheUpdate.documentFrontUrl = newUrl;
        if (field === "documentBackUrl") cacheUpdate.documentBackUrl = newUrl;
        if (field === "selfieUrl") cacheUpdate.selfieUrl = newUrl;
        if (field === "driversLicenseUrl") cacheUpdate.driversLicenseUrl = newUrl;
        updateMeCachePartial(cacheUpdate);

        router.replace(
          `/auth/upload-document/photos?${buildPhotosParams(currentStep).toString()}`,
          { scroll: false }
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setUploading(false);
      }
    },
    [currentStep, steps, router, uploadedUrls, t, buildPhotosParams]
  );

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteConfirm) return;
    const field = FILE_KEY_TO_FIELD[deleteConfirm.fileKey];
    if (!field) return;

    setDeleting(true);
    try {
      await uploadDocuments({ [field]: null } as DocumentUploadInput);
      const nextUrls = { ...uploadedUrls };
      delete nextUrls[deleteConfirm.fileKey];
      setUploadedUrls(nextUrls);
      setLocalPreviews((prev) => {
        if (!(deleteConfirm.fileKey in prev)) return prev;
        const rest = { ...prev };
        const old = rest[deleteConfirm.fileKey];
        if (old) {
          try {
            URL.revokeObjectURL(old);
          } catch {
            /* noop */
          }
        }
        delete rest[deleteConfirm.fileKey];
        return rest;
      });
      setDeleteConfirm(null);

      const deleteCacheUpdate: Record<string, unknown> = { isPhotosUploaded: false };
      if (field === "documentFrontUrl") deleteCacheUpdate.documentFrontUrl = null;
      if (field === "documentBackUrl") deleteCacheUpdate.documentBackUrl = null;
      if (field === "selfieUrl") deleteCacheUpdate.selfieUrl = null;
      if (field === "driversLicenseUrl") deleteCacheUpdate.driversLicenseUrl = null;
      updateMeCachePartial(deleteCacheUpdate);

      const stepIdx = steps.findIndex((s) => s.fileKey === deleteConfirm.fileKey);
      const step = stepIdx >= 0 ? stepIdx : 0;
      router.replace(
        `/auth/upload-document/photos?${buildPhotosParams(step).toString()}`,
        { scroll: false }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setDeleting(false);
    }
  }, [deleteConfirm, router, uploadedUrls, steps, buildPhotosParams]);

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
      documentFrontUrl: me.documentFrontUrl,
      documentBackUrl: me.documentBackUrl,
      selfieUrl: me.selfieUrl,
      driversLicenseUrl: app?.driversLicenseUrl ?? null,
    });
  }, []);

  const pushFinish = useCallback(async () => {
    await syncCacheBeforeFinish();
    const q = new URLSearchParams(searchParams.toString());
    q.set("citizen", String(isCitizen));
    if (isCitizen && kzMode) q.set("mode", kzMode);
    router.push(`/auth/upload-document/finish?${q.toString()}`);
  }, [syncCacheBeforeFinish, router, isCitizen, kzMode, searchParams]);

  const handleNext = useCallback(async () => {
    if (currentStep < steps.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep((prev) => prev + 1);
      setError(null);
      router.replace(
        `/auth/upload-document/photos?${buildPhotosParams(nextStep).toString()}`,
        { scroll: false }
      );
    } else {
      await pushFinish();
    }
  }, [currentStep, steps.length, router, pushFinish, buildPhotosParams]);

  const handleBack = useCallback(() => {
    setError(null);
    if (currentStep > 0) {
      const prevStep = currentStep - 1;
      setCurrentStep((prev) => prev - 1);
      router.replace(
        `/auth/upload-document/photos?${buildPhotosParams(prevStep).toString()}`,
        { scroll: false }
      );
    } else if (isCitizen && kzMode) {
      updateMeCachePartial({ kzDocumentsUploadMode: null });
      const params = new URLSearchParams(searchParams.toString());
      params.delete("mode");
      params.delete("step");
      router.replace(`/auth/upload-document/photos?${params.toString()}`, { scroll: false });
    } else {
      router.push(informationsHref());
    }
  }, [
    currentStep,
    router,
    informationsHref,
    isCitizen,
    kzMode,
    updateMeCachePartial,
    buildPhotosParams,
    searchParams,
  ]);

  if (showModeSelector) {
    return (
      <>
        {topSlot ? <div className={styles.modeSelectorTop}>{topSlot}</div> : null}
        <DocumentModeSelector
          onSelect={handleModeSelect}
          onBack={() => router.push(informationsHref())}
        />
      </>
    );
  }

  const step = steps[currentStep];
  const currentUrl = step ? uploadedUrls[step.fileKey] : undefined;
  const currentLocalPreview = step ? localPreviews[step.fileKey] : undefined;
  /** Серверные пути uploads/... без домена — через getImageUrl, иначе браузер клеит к /auth/upload-document/photos/... */
  const resolvedServerUrl =
    currentUrl && !currentLocalPreview ? getImageUrl(currentUrl) ?? currentUrl : undefined;
  // Для image <img> предпочитаем локальный blob (Celery ещё не сконвертил серверный WebP сразу после загрузки).
  const previewSrc = currentLocalPreview ?? resolvedServerUrl;
  const progressPct = steps.length > 0 ? ((currentStep + 1) / steps.length) * 100 : 0;
  const allUploaded = steps.length > 0 && steps.every((s) => !!uploadedUrls[s.fileKey]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        {topSlot ?? (
          <div className={styles.progress}>
            <div className={styles.progressBar} style={{ width: `${progressPct}%` }} />
          </div>
        )}
      </header>

      {error && (
        <div className={styles.errorBar} role="alert">
          <span>{error}</span>
          <button type="button" className={styles.errorClose} onClick={() => setError(null)}>
            <X size={18} />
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
                      url={resolvedServerUrl ?? currentUrl!}
                      errorMessage={t("pdfPreviewError")}
                      openInNewTabLabel={t("openPdf")}
                    />
                  </div>
                ) : (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewSrc ?? ""}
                      alt={step.title}
                      className={styles.previewImage}
                      onError={(e) => {
                        // Если локальный blob недоступен (например, после hot-reload) — падаем на серверный URL.
                        const img = e.currentTarget;
                        const fallback = resolvedServerUrl ?? currentUrl;
                        if (fallback && img.src !== fallback) {
                          img.src = fallback;
                        }
                      }}
                    />
                  </>
                )}
                <button
                  type="button"
                  className={styles.deleteBtn}
                  onClick={() => setDeleteConfirm({ fileKey: step.fileKey, url: currentUrl })}
                  aria-label={t("deletePhoto")}
                >
                  <X size={22} />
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
