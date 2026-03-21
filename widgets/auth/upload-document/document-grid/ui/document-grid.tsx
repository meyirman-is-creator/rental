"use client";

import React from "react";
import { IoDocumentTextOutline } from "react-icons/io5";
import styles from "./document-grid.module.scss";

interface DocumentItem {
  label: string;
  url: string | null;
}

interface DocumentGridProps {
  documents: DocumentItem[];
  noPhotoText: string;
  pdfFileText: string;
}

function isPdf(url: string): boolean {
  try {
    const path = new URL(url).pathname;
    return path.toLowerCase().endsWith(".pdf");
  } catch {
    return url.toLowerCase().endsWith(".pdf");
  }
}

export function DocumentGrid({ documents, noPhotoText, pdfFileText }: DocumentGridProps) {
  return (
    <div className={styles.documentsGrid}>
      {documents.map((doc, index) => (
        <div key={index} className={styles.documentCard}>
          <div className={styles.documentImageWrap}>
            {doc.url ? (
              isPdf(doc.url) ? (
                <div className={styles.pdfPlaceholder}>
                  <IoDocumentTextOutline size={32} />
                  <span>{pdfFileText}</span>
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
