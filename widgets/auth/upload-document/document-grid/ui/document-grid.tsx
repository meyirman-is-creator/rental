"use client";

import React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { MdEdit } from "react-icons/md";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./document-grid.module.scss";

const PdfInlinePreview = dynamic(
  () =>
    import("@/features/auth/upload-document/upload-photos/ui/pdf-inline-preview").then(
      (m) => m.PdfInlinePreview,
    ),
  { ssr: false },
);

export interface DocumentGridItem {
  label: string;
  url: string | null;
  editHref: string;
}

interface DocumentGridProps {
  documents: DocumentGridItem[];
  noPhotoText: string;
  pdfPreviewError: string;
  openPdfLabel: string;
  editLabel: string;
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
  editLabel,
}: DocumentGridProps) {
  return (
    <div className={styles.documentsGrid}>
      {documents.map((doc, index) => {
        const resolvedUrl = doc.url ? getImageUrl(doc.url) ?? doc.url : null;
        return (
        <div key={index} className={styles.documentCard}>
          <div className={styles.documentImageWrap}>
            <Link
              href={doc.editHref}
              className={styles.cardEditBtn}
              aria-label={`${editLabel}: ${doc.label}`}
              scroll={false}
            >
              <MdEdit size={18} aria-hidden />
            </Link>
            {resolvedUrl ? (
              isPdf(doc.url ?? "") ? (
                <div className={styles.pdfBlock}>
                  <div className={styles.pdfPreviewArea}>
                    <PdfInlinePreview
                      url={resolvedUrl}
                      errorMessage={pdfPreviewError}
                      openInNewTabLabel={openPdfLabel}
                      hideFallbackLink
                      compact
                    />
                  </div>
                  <a
                    href={resolvedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.pdfOpenLink}
                  >
                    {openPdfLabel}
                  </a>
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={resolvedUrl} alt={doc.label} className={styles.documentImage} />
              )
            ) : (
              <div className={styles.noImage}>
                <span>{noPhotoText}</span>
              </div>
            )}
          </div>
          <p className={styles.documentLabel}>{doc.label}</p>
        </div>
      );
      })}
    </div>
  );
}
