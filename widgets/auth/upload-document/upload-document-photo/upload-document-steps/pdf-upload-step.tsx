"use client";

import React, { useCallback, useRef, useState } from "react";
import { MdPictureAsPdf } from "react-icons/md";
import { UploadDocumentConsentDocViewer } from "@/features/auth/upload-document/consent-doc-viewer";
import styles from "./pdf-upload-step.module.scss";

const CONSENT_DOC_URL = "/docs/html/consent_to_the_processing_of_personaldata.html";

interface PdfUploadStepProps {
  stepNumber: number;
  title: string;
  description: string;
  buttonText: string;
  onFileSelected: (file: File) => void;
  onBack: () => void;
  backLabel: string;
  consentBeforeLink: string;
  consentLink: string;
  consentDocTitle: string;
}

export function PdfUploadStep({
  stepNumber,
  title,
  description,
  buttonText,
  onFileSelected,
  onBack,
  backLabel,
  consentBeforeLink,
  consentLink,
  consentDocTitle,
}: PdfUploadStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [showConsentViewer, setShowConsentViewer] = useState(false);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onFileSelected(file);
        e.target.value = "";
      }
    },
    [onFileSelected]
  );

  return (
    <div className={styles.container}>
      <div className={styles.iconArea} aria-hidden>
        <MdPictureAsPdf size={72} className={styles.pdfIcon} />
      </div>

      <div className={styles.content}>
        <h2 className={styles.title}>
          {stepNumber}. {title}
        </h2>
        <p className={styles.description}>{description}</p>
      </div>

      <p className={styles.consentBlock}>
        {consentBeforeLink}
        <button
          type="button"
          className={styles.consentLink}
          onClick={() => setShowConsentViewer(true)}
        >
          {consentLink}
        </button>
      </p>

      <div className={styles.buttonArea}>
        <button type="button" className={styles.backButton} onClick={onBack} aria-label={backLabel}>
          {backLabel}
        </button>
        <button type="button" className={styles.primaryButton} onClick={() => inputRef.current?.click()}>
          {buttonText}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleChange}
          className={styles.hiddenInput}
        />
      </div>

      {showConsentViewer && (
        <UploadDocumentConsentDocViewer
          title={consentDocTitle}
          url={CONSENT_DOC_URL}
          onClose={() => setShowConsentViewer(false)}
        />
      )}
    </div>
  );
}
