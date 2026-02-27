"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { createPortal } from "react-dom";
import { IoCloudUploadOutline } from "react-icons/io5";
import { IoIosArrowForward } from "react-icons/io";
import { MdClose } from "react-icons/md";
import { ConfirmModal } from "@/features/auth/auth-upload-document-certificates/confirm-modal";
import { UploadDocumentConsentDocViewer } from "@/features/auth/auth-upload-document/upload-document-consent-doc-viewer";
import { uploadFile, deleteFile } from "@/shared/api/storage-api";
import { uploadDocuments, getMe, getMyApplication, saveMeCache, updateMeCachePartial } from "@/entities/auth";
import type { DocumentUploadInput } from "@/entities/auth/model/types";
import styles from "./page.module.scss";

type GuideType = "psychNeurology" | "pension" | null;

export default function UploadDocumentCertificatesPage() {
  const t = useTranslations("authUploadDocumentCertificates");
  const router = useRouter();
  const searchParams = useSearchParams();
  const isCitizen = searchParams.get("citizen") === "true";

  const [file1, setFile1] = useState<File | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const getParam = (k: string) => searchParams.get(k) ?? "";
  const [url1, setUrl1] = useState<string | null>(() => getParam("psychNeurologyCertificateUrl") || null);
  const [url2, setUrl2] = useState<string | null>(() => getParam("pensionContributionsCertificateUrl") || null);
  const [uploading1, setUploading1] = useState(false);
  const [uploading2, setUploading2] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState<GuideType>(null);
  const [showConsentViewer, setShowConsentViewer] = useState(false);
  const [clearConfirm, setClearConfirm] = useState<1 | 2 | null>(null);
  const [deleting, setDeleting] = useState(false);

  const input1Ref = useRef<HTMLInputElement>(null);
  const input2Ref = useRef<HTMLInputElement>(null);
  const url1Ref = useRef<string | null>(null);
  const url2Ref = useRef<string | null>(null);

  const backHref = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("citizen", String(isCitizen));
    return `/auth/upload-document/photos?${params.toString()}`;
  }, [searchParams, isCitizen]);

  const handleBack = useCallback(() => {
    router.push(backHref());
  }, [router, backHref]);

  useEffect(() => {
    url1Ref.current = url1;
    url2Ref.current = url2;
  }, [url1, url2]);

  const updateUrlOnly = useCallback((url1Val?: string | null, url2Val?: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("citizen", String(isCitizen));
    const u1 = url1Val !== undefined ? url1Val : url1Ref.current;
    const u2 = url2Val !== undefined ? url2Val : url2Ref.current;
    if (u1) params.set("psychNeurologyCertificateUrl", u1);
    else params.delete("psychNeurologyCertificateUrl");
    if (u2) params.set("pensionContributionsCertificateUrl", u2);
    else params.delete("pensionContributionsCertificateUrl");
    router.replace(`/auth/upload-document/certificates?${params.toString()}`, { scroll: false });
  }, [searchParams, isCitizen, router]);

  const handleFileChange = useCallback(
    (which: 1 | 2) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      e.target.value = "";

      if (which === 1) {
        setFile1(file);
        setError(null);
        setUploading1(true);
        uploadFile(file, "documents")
          .then(async (res) => {
            setUrl1(res.url);
            const payload: DocumentUploadInput = { psychNeurologyCertificateUrl: res.url };
            if (url2Ref.current) payload.pensionContributionsCertificateUrl = url2Ref.current;
            await uploadDocuments(payload);
            updateMeCachePartial({
              isCertificatesUploaded: !!url2Ref.current,
              psychNeurologyCertificateUrl: res.url,
            });
            updateUrlOnly(res.url, url2Ref.current);
          })
          .catch((err) =>
            setError(err instanceof Error ? err.message : t("uploadError"))
          )
          .finally(() => setUploading1(false));
      } else {
        setFile2(file);
        setError(null);
        setUploading2(true);
        uploadFile(file, "documents")
          .then(async (res) => {
            setUrl2(res.url);
            const payload: DocumentUploadInput = { pensionContributionsCertificateUrl: res.url };
            if (url1Ref.current) payload.psychNeurologyCertificateUrl = url1Ref.current;
            await uploadDocuments(payload);
            updateMeCachePartial({
              isCertificatesUploaded: !!url1Ref.current,
              pensionContributionsCertificateUrl: res.url,
            });
            updateUrlOnly(url1Ref.current, res.url);
          })
          .catch((err) =>
            setError(err instanceof Error ? err.message : t("uploadError"))
          )
          .finally(() => setUploading2(false));
      }
    },
    [t, updateUrlOnly]
  );

  const handleZoneClick = useCallback((which: 1 | 2) => {
    if (which === 1) input1Ref.current?.click();
    else input2Ref.current?.click();
  }, []);

  const handleClearClick = useCallback((which: 1 | 2) => {
    setClearConfirm(which);
  }, []);

  const handleClearConfirm = useCallback(async () => {
    if (!clearConfirm) return;
    const which = clearConfirm;
    setClearConfirm(null);
    const prevUrl = which === 1 ? url1 : url2;
    if (!prevUrl) return;
    setDeleting(true);
    try {
      await deleteFile(prevUrl);
      const field = which === 1 ? "psychNeurologyCertificateUrl" : "pensionContributionsCertificateUrl";
      await uploadDocuments({ [field]: null } as DocumentUploadInput);
      if (which === 1) {
        setFile1(null);
        setUrl1(null);
        url1Ref.current = null;
        updateMeCachePartial({ isCertificatesUploaded: false, psychNeurologyCertificateUrl: null });
        updateUrlOnly(null, url2Ref.current);
      } else {
        setFile2(null);
        setUrl2(null);
        url2Ref.current = null;
        updateMeCachePartial({ isCertificatesUploaded: false, pensionContributionsCertificateUrl: null });
        updateUrlOnly(url1Ref.current, null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setDeleting(false);
    }
  }, [clearConfirm, url1, url2, updateUrlOnly]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!url1 || !url2) return;
      setSubmitting(true);
      try {
        await uploadDocuments({
          psychNeurologyCertificateUrl: url1,
          pensionContributionsCertificateUrl: url2,
        } as DocumentUploadInput);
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
          psychNeurologyCertificateUrl: url1,
          pensionContributionsCertificateUrl: url2,
        });
        router.push(`/auth/upload-document/finish?citizen=${isCitizen}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : t("uploadError"));
      } finally {
        setSubmitting(false);
      }
    },
    [url1, url2, router, isCitizen, t]
  );

  const steps1 = t("psychNeurologyGuide").split("⇒").map((s) => s.trim());
  const steps2 = t("pensionGuide").split("⇒").map((s) => s.trim());

  const canSubmit = Boolean(url1 && url2);
  const anyUploading = uploading1 || uploading2;
  const isBusy = anyUploading || submitting;

  const renderGuideModal = () => {
    if (!guideOpen) return null;
    const title =
      guideOpen === "psychNeurology"
        ? t("guideTitlePsychNeurology")
        : t("guideTitlePension");
    const steps = guideOpen === "psychNeurology" ? steps1 : steps2;

    return createPortal(
      <div
        className={styles.modalOverlay}
        onClick={() => setGuideOpen(null)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-modal-title"
      >
        <div
          className={styles.modalContent}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={styles.modalHeader}>
            <h2 id="guide-modal-title" className={styles.modalTitle}>
              {title}
            </h2>
            <button
              type="button"
              className={styles.modalClose}
              onClick={() => setGuideOpen(null)}
              aria-label={t("back")}
            >
              <MdClose size={24} />
            </button>
          </div>
          <div className={styles.modalBody}>
            {steps.map((step, index) => (
              <div key={index} className={styles.stepItem}>
                <div className={styles.stepNum}>{index + 1}</div>
                <p className={styles.stepText}>{step}</p>
              </div>
            ))}
            <div className={styles.noteBox}>
              <div className={styles.noteIcon}>!</div>
              <p className={styles.noteText}>
                <strong>{t("note")}:</strong> {t("saveToFiles")}
              </p>
            </div>
          </div>
        </div>
      </div>,
      document.body
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.headline}>{t("title")}</h1>
        <p className={styles.noticeCard}>{t("importantNote")}</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.certificateBlock}>
            <div className={styles.labelRow}>
              <span className={styles.certificateNum}>1</span>
              <span className={styles.certificateLabel}>
                {t("certificate1Label")} <span className={styles.required}>*</span>
              </span>
            </div>
            <button
              type="button"
              className={styles.guideLink}
              onClick={() => setGuideOpen("psychNeurology")}
            >
              {t("howToGetCertificate")}
              <IoIosArrowForward size={14} />
            </button>
            <input
              ref={input1Ref}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className={styles.fileInputHidden}
              onChange={handleFileChange(1)}
              aria-label={t("certificate1Label")}
            />
            <div
              className={`${styles.fileDropZone} ${file1 || url1 ? styles.hasFile : ""}`}
              onClick={() => handleZoneClick(1)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleZoneClick(1);
                }
              }}
            >
              {(file1 || url1) && (
                <button
                  type="button"
                  className={styles.clearBtn}
                  onClick={(e) => { e.stopPropagation(); handleClearClick(1); }}
                  aria-label={t("back")}
                >
                  <MdClose size={18} />
                </button>
              )}
              <IoCloudUploadOutline className={styles.cloudIcon} />
              <span className={styles.fileDropZoneText}>
                {uploading1
                  ? t("uploading")
                  : file1
                    ? file1.name
                    : url1
                      ? t("certificate1Label")
                      : t("selectFile")}
              </span>
              {file1 && !uploading1 && (
                <span className={styles.fileName}>
                  {(file1.size / 1024).toFixed(1)} KB
                </span>
              )}
            </div>
          </div>

          <div className={styles.certificateBlock}>
            <div className={styles.labelRow}>
              <span className={styles.certificateNum}>2</span>
              <span className={styles.certificateLabel}>
                {t("certificate2Label")} <span className={styles.required}>*</span>
              </span>
            </div>
            <button
              type="button"
              className={styles.guideLink}
              onClick={() => setGuideOpen("pension")}
            >
              {t("howToGetCertificate")}
              <IoIosArrowForward size={14} />
            </button>
            <input
              ref={input2Ref}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className={styles.fileInputHidden}
              onChange={handleFileChange(2)}
              aria-label={t("certificate2Label")}
            />
            <div
              className={`${styles.fileDropZone} ${file2 || url2 ? styles.hasFile : ""}`}
              onClick={() => handleZoneClick(2)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleZoneClick(2);
                }
              }}
            >
              {(file2 || url2) && (
                <button
                  type="button"
                  className={styles.clearBtn}
                  onClick={(e) => { e.stopPropagation(); handleClearClick(2); }}
                  aria-label={t("back")}
                >
                  <MdClose size={18} />
                </button>
              )}
              <IoCloudUploadOutline className={styles.cloudIcon} />
              <span className={styles.fileDropZoneText}>
                {uploading2
                  ? t("uploading")
                  : file2
                    ? file2.name
                    : url2
                      ? t("certificate2Label")
                      : t("selectFile")}
              </span>
              {file2 && !uploading2 && (
                <span className={styles.fileName}>
                  {(file2.size / 1024).toFixed(1)} KB
                </span>
              )}
            </div>
          </div>

          <p className={styles.consentBlock}>
            {t("consentBeforeLink")}
            <button
              type="button"
              className={styles.consentLink}
              onClick={() => setShowConsentViewer(true)}
            >
              {t("consentLink")}
            </button>
          </p>

          {error && (
            <p className={styles.errorText} role="alert">{error}</p>
          )}

          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.backButton}
              onClick={handleBack}
            >
              {t("back")}
            </button>
            <button
              type="submit"
              className={styles.sendBtn}
              disabled={!canSubmit || isBusy}
            >
              {isBusy ? t("uploading") : t("sendButton")}
            </button>
          </div>
        </form>
      </div>

      {guideOpen && renderGuideModal()}
      {clearConfirm && (
        <ConfirmModal
          title={t("deleteConfirmTitle")}
          message={t("deleteConfirmMessage")}
          confirmLabel={t("deleteConfirmYes")}
          cancelLabel={t("deleteConfirmNo")}
          onConfirm={handleClearConfirm}
          onCancel={() => setClearConfirm(null)}
          loading={deleting}
        />
      )}
      {showConsentViewer && (
        <UploadDocumentConsentDocViewer
          title={t("consentDocTitle")}
          onClose={() => setShowConsentViewer(false)}
        />
      )}
    </div>
  );
}
