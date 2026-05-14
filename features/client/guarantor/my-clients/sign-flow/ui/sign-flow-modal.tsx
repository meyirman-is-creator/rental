"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { ArrowLeft, CheckCircle2, Circle } from "lucide-react";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import {
  GuarantorInfoCard,
  type GuarantorInfoRow,
} from "@/widgets/client/guarantor/shared";
import {
  GuarantorDocViewer,
  resolveGuarantorDocViewUrl,
  type GuarantorContractInjectData,
} from "@/features/client/guarantor/shared";
import {
  useSignFlow,
  type SignFlowDocTitles,
} from "../model/use-sign-flow";
import type {
  GuarantorContractStatusDto,
  GuarantorContractsResponseDto,
  GuarantorPartyDto,
} from "@/entities/client/guarantor";
import styles from "./sign-flow-modal.module.scss";

interface SignFlowModalProps {
  guarantorRelationshipId: string;
  client: GuarantorPartyDto;
  initialContract: GuarantorContractStatusDto;
  contracts: GuarantorContractsResponseDto | null;
  contractsLoading: boolean;
  onClose: () => void;
  onCompleted: () => void;
  /** Вызывается после каждой успешной подписи — для рефетча списков. */
  onSigned?: () => void;
}

export function SignFlowModal({
  guarantorRelationshipId,
  client,
  initialContract,
  contracts,
  contractsLoading,
  onClose,
  onCompleted,
  onSigned,
}: SignFlowModalProps) {
  const t = useTranslations("clientGuarantor.sign");
  const tCommon = useTranslations("common.actions");
  const me = useAppSelector(selectUser);

  const titles: SignFlowDocTitles = {
    guarantorContract: t("doc.guarantorContract.title"),
    guarantorMainContract: t("doc.guarantorMainContract.title"),
  };
  const flow = useSignFlow({
    guarantorRelationshipId,
    contracts,
    initialContract,
    titles,
    onSigned: () => onSigned?.(),
  });

  const [docIndex, setDocIndex] = useState<number | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && docIndex === null) onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [docIndex, onClose]);

  const clientFullName =
    client.full_name ||
    [client.last_name, client.first_name, client.middle_name]
      .filter(Boolean)
      .join(" ") ||
    client.phone;

  const guarantorFullName =
    [me?.lastName, me?.firstName, me?.middleName]
      .filter(Boolean)
      .join(" ") ||
    me?.phone ||
    "";

  const injectData: GuarantorContractInjectData = {
    full_name: guarantorFullName,
    login: me?.phone ?? "",
    digital_signature: me?.digitalSignature ?? "",
    guarantor_id: me?.id ?? "",
    guarantor_phone: me?.phone ?? "",
    guarantor_iin: me?.iin ?? "",
    guarantor_email: me?.email ?? "",
    renter: clientFullName,
    client_id: client.id,
    client_phone: client.phone,
    client_iin: client.iin ?? "",
    client_email: "",
    guarantee_id: guarantorRelationshipId,
  };

  const guarantorRows: GuarantorInfoRow[] = [
    { label: t("card.guarantorFullName"), value: guarantorFullName },
    {
      label: t("card.signature"),
      value: me?.digitalSignature ?? "",
      monospace: true,
    },
  ];

  const clientRows: GuarantorInfoRow[] = [
    { label: t("card.clientFullName"), value: clientFullName },
    { label: t("card.clientLogin"), value: client.phone },
    { label: t("card.clientId"), value: client.id, monospace: true },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flow.allChecked) return;
    onCompleted();
  };

  const handleSignRow = (index: number) => {
    flow.signRow(index);
  };

  const docRow = docIndex != null ? flow.rows[docIndex] : null;
  const docResolved = docRow
    ? resolveGuarantorDocViewUrl(docRow.file?.file_url, docRow.contractType)
    : null;

  const content = (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <header className={styles.header}>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={tCommon("back")}
          >
            <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
          </button>
          <h2 className={styles.title}>{t("modalTitle")}</h2>
          <span className={styles.headerSpacer} aria-hidden />
        </header>

        <form className={styles.body} onSubmit={handleSubmit}>
          <p className={styles.subhead}>{t("subhead")}</p>

          <GuarantorInfoCard
            title={t("card.guarantorTitle")}
            rows={guarantorRows}
            copyLabel={tCommon("copy")}
          />

          <GuarantorInfoCard
            title={t("card.clientTitle")}
            rows={clientRows}
            copyLabel={tCommon("copy")}
          />

          {flow.error && (
            <p className={styles.error} role="alert">
              {flow.error}
            </p>
          )}

          <div className={styles.checkList}>
            {flow.rows.map((row, index) => (
              <button
                key={row.contractType}
                type="button"
                className={styles.checkRow}
                onClick={() => handleSignRow(index)}
                aria-pressed={flow.checks[index]}
                disabled={flow.signingIndex !== null || flow.checks[index]}
              >
                {flow.checks[index] ? (
                  <CheckCircle2
                    size={22}
                    strokeWidth={1.8}
                    aria-hidden
                    className={styles.checkIconActive}
                  />
                ) : flow.signingIndex === index ? (
                  <span className={styles.checkSpinner} aria-hidden />
                ) : (
                  <Circle
                    size={22}
                    strokeWidth={1.8}
                    aria-hidden
                    className={styles.checkIcon}
                  />
                )}
                <span className={styles.checkLabel}>
                  {t.rich("checkLabel", {
                    docTitle: row.title,
                    link: (chunks) => (
                      <span
                        className={styles.checkLink}
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          setDocIndex(index);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            e.stopPropagation();
                            setDocIndex(index);
                          }
                        }}
                      >
                        {chunks}
                      </span>
                    ),
                  })}
                  {flow.signingIndex === index && (
                    <span className={styles.checkSigning}>
                      {" "}
                      · {t("signing")}
                    </span>
                  )}
                </span>
              </button>
            ))}
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={!flow.allChecked || contractsLoading}
          >
            {flow.allChecked ? t("submitDone") : t("submitPending")}
          </button>
        </form>
      </div>

      {docRow && docResolved && (
        <GuarantorDocViewer
          url={docResolved.url}
          title={docRow.title}
          injectData={docResolved.useInject ? injectData : null}
          onClose={() => setDocIndex(null)}
        />
      )}
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
