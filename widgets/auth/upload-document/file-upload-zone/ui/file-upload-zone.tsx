"use client";

import React, { useRef, useCallback } from "react";
import { IoCloudUploadOutline } from "react-icons/io5";
import { MdClose } from "react-icons/md";
import styles from "./file-upload-zone.module.scss";

interface FileUploadZoneProps {
  file: File | null;
  url: string | null;
  uploading: boolean;
  uploadingText: string;
  selectFileText: string;
  uploadedLabel: string;
  onFileSelect: (file: File) => void;
  onClear: () => void;
  clearLabel: string;
  accept?: string;
  ariaLabel: string;
}

export function FileUploadZone({
  file,
  url,
  uploading,
  uploadingText,
  selectFileText,
  uploadedLabel,
  onFileSelect,
  onClear,
  clearLabel,
  accept = ".pdf,.jpg,.jpeg,.png,.webp",
  ariaLabel,
}: FileUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (!f) return;
      e.target.value = "";
      onFileSelect(f);
    },
    [onFileSelect]
  );

  const handleZoneClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const hasFile = !!(file || url);
  const displayText = uploading
    ? uploadingText
    : file
      ? file.name
      : url
        ? uploadedLabel
        : selectFileText;

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className={styles.fileInputHidden}
        onChange={handleChange}
        aria-label={ariaLabel}
      />
      <div
        className={`${styles.fileDropZone} ${hasFile ? styles.hasFile : ""}`}
        onClick={handleZoneClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleZoneClick();
          }
        }}
      >
        {hasFile && (
          <button
            type="button"
            className={styles.clearBtn}
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            aria-label={clearLabel}
          >
            <MdClose size={18} />
          </button>
        )}
        <IoCloudUploadOutline className={styles.cloudIcon} />
        <span className={styles.fileDropZoneText}>{displayText}</span>
        {file && !uploading && (
          <span className={styles.fileName}>
            {(file.size / 1024).toFixed(1)} KB
          </span>
        )}
      </div>
    </>
  );
}
