"use client";

import React, { useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { createPortal } from "react-dom";
import { MdArrowBack } from "react-icons/md";
import { IoCloudUploadOutline } from "react-icons/io5";
import { IoMdInformationCircleOutline } from "react-icons/io";
import { MdClose } from "react-icons/md";
import { UploadDocumentConsentDocViewer } from "@/features/auth/auth-upload-document/upload-document-consent-doc-viewer";
import styles from "./page.module.scss";

type GuideType = "psychNeurology" | "pension" | null;

export default function UploadDocumentCertificatesPage() {
  const t = useTranslations("authUploadDocumentCertificates");
  const router = useRouter();
  const searchParams = useSearchParams();
  const isCitizen = searchParams.get("citizen") === "true";

  const [file1, setFile1] = useState<File | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const [guideOpen, setGuideOpen] = useState<GuideType>(null);
  const [showConsentViewer, setShowConsentViewer] = useState(false);

  const input1Ref = useRef<HTMLInputElement>(null);
  const input2Ref = useRef<HTMLInputElement>(null);

  const backHref = `/auth/upload-document/informations?citizen=${isCitizen}`;

  const handleFileChange = useCallback(
    (which: 1 | 2) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        if (which === 1) setFile1(file);
        else setFile2(file);
      }
      e.target.value = "";
    },
    []
  );

  const handleZoneClick = useCallback((which: 1 | 2) => {
    if (which === 1) input1Ref.current?.click();
    else input2Ref.current?.click();
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!file1 || !file2) return;
      // TODO: отправить файлы и перейти дальше
      router.push("/auth");
    },
    [file1, file2, router]
  );

  const steps1 = t("psychNeurologyGuide").split("⇒").map((s) => s.trim());
  const steps2 = t("pensionGuide").split("⇒").map((s) => s.trim());

  const canSubmit = Boolean(file1 && file2);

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
      <header className={styles.header}>
        <Link
          href={backHref}
          className={styles.backLink}
          aria-label={t("back")}
        >
          <MdArrowBack size={26} />
        </Link>
      </header>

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
              <button
                type="button"
                className={styles.infoBtn}
                onClick={() => setGuideOpen("psychNeurology")}
                aria-label={t("guideTitlePsychNeurology")}
              >
                <IoMdInformationCircleOutline size={18} />
              </button>
            </div>
            <input
              ref={input1Ref}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className={styles.fileInputHidden}
              onChange={handleFileChange(1)}
              aria-label={t("certificate1Label")}
            />
            <div
              className={`${styles.fileDropZone} ${file1 ? styles.hasFile : ""}`}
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
              <IoCloudUploadOutline className={styles.cloudIcon} />
              <span className={styles.fileDropZoneText}>
                {file1 ? file1.name : t("selectFile")}
              </span>
              {file1 && (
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
              <button
                type="button"
                className={styles.infoBtn}
                onClick={() => setGuideOpen("pension")}
                aria-label={t("guideTitlePension")}
              >
                <IoMdInformationCircleOutline size={18} />
              </button>
            </div>
            <input
              ref={input2Ref}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className={styles.fileInputHidden}
              onChange={handleFileChange(2)}
              aria-label={t("certificate2Label")}
            />
            <div
              className={`${styles.fileDropZone} ${file2 ? styles.hasFile : ""}`}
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
              <IoCloudUploadOutline className={styles.cloudIcon} />
              <span className={styles.fileDropZoneText}>
                {file2 ? file2.name : t("selectFile")}
              </span>
              {file2 && (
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

          <button
            type="submit"
            className={styles.sendBtn}
            disabled={!canSubmit}
          >
            {t("sendButton")}
          </button>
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
