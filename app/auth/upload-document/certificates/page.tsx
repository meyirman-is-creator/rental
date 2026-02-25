"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { createPortal } from "react-dom";
import { IoCloudUploadOutline } from "react-icons/io5";
import { IoIosArrowForward } from "react-icons/io";
import { MdClose } from "react-icons/md";
import { UploadDocumentConsentDocViewer } from "@/features/auth/auth-upload-document/upload-document-consent-doc-viewer";
import { uploadFile, deleteFile } from "@/shared/api/storage-api";
import { uploadDocuments, getMyApplication } from "@/entities/auth";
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
  const [url1, setUrl1] = useState<string | null>(null);
  const [url2, setUrl2] = useState<string | null>(null);
  const [uploading1, setUploading1] = useState(false);
  const [uploading2, setUploading2] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState<GuideType>(null);
  const [showConsentViewer, setShowConsentViewer] = useState(false);

  const input1Ref = useRef<HTMLInputElement>(null);
  const input2Ref = useRef<HTMLInputElement>(null);
  const url1Ref = useRef<string | null>(null);
  const url2Ref = useRef<string | null>(null);

  useEffect(() => {
    url1Ref.current = url1;
    url2Ref.current = url2;
  }, [url1, url2]);

  const backHref = `/auth/upload-document/photos?citizen=${isCitizen}`;
  const handleBack = useCallback(() => {
    router.push(backHref);
  }, [router, backHref]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const app = await getMyApplication();
        if (cancelled || !app) return;
        if (app.psychNeurologyCertificateUrl) setUrl1(app.psychNeurologyCertificateUrl);
        if (app.pensionContributionsCertificateUrl) setUrl2(app.pensionContributionsCertificateUrl);
      } catch {
        /* user can still upload new files */
      }
    })();
    return () => { cancelled = true; };
  }, []);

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
          .then((res) =>
            uploadDocuments({
              psychNeurologyCertificateUrl: res.url,
              pensionContributionsCertificateUrl: url2Ref.current ?? undefined,
            } as DocumentUploadInput).then(() => res)
          )
          .then((res) => setUrl1(res.url))
          .catch((err) =>
            setError(err instanceof Error ? err.message : t("uploadError"))
          )
          .finally(() => setUploading1(false));
      } else {
        setFile2(file);
        setError(null);
        setUploading2(true);
        uploadFile(file, "documents")
          .then((res) =>
            uploadDocuments({
              psychNeurologyCertificateUrl: url1Ref.current ?? undefined,
              pensionContributionsCertificateUrl: res.url,
            } as DocumentUploadInput).then(() => res)
          )
          .then((res) => setUrl2(res.url))
          .catch((err) =>
            setError(err instanceof Error ? err.message : t("uploadError"))
          )
          .finally(() => setUploading2(false));
      }
    },
    [t]
  );

  const handleZoneClick = useCallback((which: 1 | 2) => {
    if (which === 1) input1Ref.current?.click();
    else input2Ref.current?.click();
  }, []);

  const handleClear = useCallback((which: 1 | 2) => {
    if (which === 1) {
      const prevUrl = url1;
      setFile1(null);
      setUrl1(null);
      if (prevUrl) {
        deleteFile(prevUrl).catch(() => {});
      }
      uploadDocuments({
        psychNeurologyCertificateUrl: null,
      } as DocumentUploadInput).catch(() => {});
    } else {
      const prevUrl = url2;
      setFile2(null);
      setUrl2(null);
      if (prevUrl) {
        deleteFile(prevUrl).catch(() => {});
      }
      uploadDocuments({
        pensionContributionsCertificateUrl: null,
      } as DocumentUploadInput).catch(() => {});
    }
  }, [url1, url2]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!url1 || !url2) return;
      router.push(`/auth/upload-document/informations?citizen=${isCitizen}`);
    },
    [url1, url2, router, isCitizen]
  );

  const steps1 = t("psychNeurologyGuide").split("⇒").map((s) => s.trim());
  const steps2 = t("pensionGuide").split("⇒").map((s) => s.trim());

  const canSubmit = Boolean(url1 && url2);
  const anyUploading = uploading1 || uploading2;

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
                  onClick={(e) => { e.stopPropagation(); handleClear(1); }}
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
                  onClick={(e) => { e.stopPropagation(); handleClear(2); }}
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
              disabled={!canSubmit || anyUploading}
            >
              {anyUploading ? t("uploading") : t("sendButton")}
            </button>
          </div>
        </form>
      </div>

      {guideOpen && renderGuideModal()}
      {showConsentViewer && (
        <UploadDocumentConsentDocViewer
          title={t("consentDocTitle")}
          onClose={() => setShowConsentViewer(false)}
        />
      )}
    </div>
  );
}
