"use client";

import { useTranslations } from "next-intl";
import {
  CheckCircle2,
  CircleDashed,
  Download,
  Eye,
  FileText,
} from "lucide-react";
import type { MechanicInspectionContractInfo } from "@/entities/mechanic/inspection/list";
import { MechanicDocumentViewer } from "@/features/mechanic/terms/shared";
import { formatTripDate } from "@/features/client/my-cars/trip-detail/format-trip";
import { useDownloadContract } from "@/features/mechanic/inspections/detail/download-contract";
import { useOpenContractViewer } from "@/features/mechanic/inspections/detail/open-contract-viewer";
import styles from "./detail-contracts.module.scss";

interface DetailContractsProps {
  inspectionId: string;
  items: MechanicInspectionContractInfo[];
}

export function DetailContracts({
  inspectionId,
  items,
}: DetailContractsProps) {
  const t = useTranslations("mechanicInspectionDetail");
  const {
    downloadingType,
    error: downloadError,
    download,
  } = useDownloadContract(inspectionId);
  const {
    openContract,
    openSource: openContractSource,
    open: handleOpen,
    close: closeViewer,
  } = useOpenContractViewer(inspectionId);

  return (
    <>
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>{t("contracts.title")}</h3>
        <div className={styles.contractList}>
          {items.map((contract) => {
            const isDownloading = downloadingType === contract.contract_type;
            const clickable = contract.can_download;
            return (
              <div
                key={contract.contract_type}
                className={`${styles.contractItem} ${clickable ? styles.contractItemClickable : ""}`}
                role={clickable ? "button" : undefined}
                tabIndex={clickable ? 0 : -1}
                aria-label={
                  clickable
                    ? `${t("contracts.openAria")} · ${contract.title}`
                    : undefined
                }
                aria-disabled={!clickable || undefined}
                onClick={() => {
                  if (!clickable) return;
                  handleOpen(contract);
                }}
                onKeyDown={(e) => {
                  if (!clickable) return;
                  if (e.key !== "Enter" && e.key !== " ") return;
                  e.preventDefault();
                  handleOpen(contract);
                }}
              >
                <span className={styles.contractIcon} aria-hidden>
                  <FileText size={20} strokeWidth={1.8} />
                </span>
                <span className={styles.contractBody}>
                  <span className={styles.contractTitleRow}>
                    <span className={styles.contractTitle}>
                      {contract.title}
                    </span>
                    {contract.signed ? (
                      <span
                        className={`${styles.contractStatusPill} ${styles.contractStatusPillSigned}`}
                      >
                        <CheckCircle2
                          size={11}
                          strokeWidth={2.4}
                          aria-hidden
                        />
                        {t("contracts.signed")}
                      </span>
                    ) : (
                      <span
                        className={`${styles.contractStatusPill} ${styles.contractStatusPillUnsigned}`}
                      >
                        <CircleDashed
                          size={11}
                          strokeWidth={2.4}
                          aria-hidden
                        />
                        {t("contracts.unsigned")}
                      </span>
                    )}
                  </span>
                  <span className={styles.contractMeta}>
                    {contract.signed && contract.signed_at
                      ? formatTripDate(contract.signed_at)
                      : clickable
                        ? t("contracts.tapToView")
                        : t("contracts.unavailable")}
                  </span>
                </span>
                <span className={styles.contractActions}>
                  <button
                    type="button"
                    aria-label={t("contracts.view")}
                    title={t("contracts.view")}
                    className={`${styles.contractActionBtn} ${styles.contractActionBtnView} ${
                      !clickable ? styles.contractActionBtnDisabled : ""
                    }`}
                    disabled={!clickable}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!clickable) return;
                      handleOpen(contract);
                    }}
                  >
                    <Eye size={16} strokeWidth={2} aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-label={t("contracts.download")}
                    title={t("contracts.download")}
                    className={`${styles.contractActionBtn} ${styles.contractActionBtnDownload} ${
                      !clickable || isDownloading
                        ? styles.contractActionBtnDisabled
                        : ""
                    }`}
                    disabled={!clickable || isDownloading}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!clickable || isDownloading) return;
                      void download(contract);
                    }}
                  >
                    <Download size={16} strokeWidth={2} aria-hidden />
                  </button>
                </span>
              </div>
            );
          })}
        </div>
        {downloadError ? (
          <p className={styles.commentText} style={{ marginTop: 10 }}>
            {t("contracts.downloadError")}: {downloadError}
          </p>
        ) : null}
      </div>

      <MechanicDocumentViewer
        open={openContract != null}
        title={openContract?.title ?? ""}
        source={openContractSource}
        onClose={closeViewer}
      />
    </>
  );
}
