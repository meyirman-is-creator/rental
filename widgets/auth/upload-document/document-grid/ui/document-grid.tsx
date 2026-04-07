"use client";

import React from "react";
import { PdfInlinePreview } from "@/features/auth/upload-document/upload-photos/ui/pdf-inline-preview";
import styles from "./document-grid.module.scss";

interface DocumentItem {
  label: string;
  url: string | null;
}

interface DocumentGridProps {
  documents: DocumentItem[];
  noPhotoText: string;
  pdfPreviewError: string;
  openPdfLabel: string;
}

function isPdf(url: string): boolean {
  try {
    const path = new URL(url).pathname;
    return path.toLowerCase().endsWith(".pdf");
  } catch {
    return url.toLowerCase().includes(".pdf");
  }
}

export function DocumentGrid({
  documents,
  noPhotoText,
  pdfPreviewError,
  openPdfLabel,
}: DocumentGridProps) {
  return (
    <div className={styles.documentsGrid}>
      {documents.map((doc, index) => (
        <div key={index} className={styles.documentCard}>
          <div className={styles.documentImageWrap}>
            {doc.url ? (
              isPdf(doc.url) ? (
                <div className={styles.pdfBlock}>
                  <div className={styles.pdfPreviewArea}>
                    <PdfInlinePreview
                      url={doc.url}
                      errorMessage={pdfPreviewError}
                      openInNewTabLabel={openPdfLabel}
                      hideFallbackLink
                      compact
                    />
                  </div>
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.pdfOpenLink}
                  >
                    {openPdfLabel}
                  </a>
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={doc.url} alt={doc.label} className={styles.documentImage} />
              )
            ) : (
              <div className={styles.noImage}>
                <span>{noPhotoText}</span>
              </div>
            )}
          </div>
          <p className={styles.documentLabel}>{doc.label}</p>
        </div>
      ))}
    </div>
  );
}
