"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { MdArrowForward, MdCheck, MdClose, MdShield } from "react-icons/md";
import { AuthDocViewer } from "@/features/auth/shared/doc-viewer";
import {
  useSignFlow,
  type SignFlowDocTitles,
} from "../model/use-sign-flow";
import type {
  GuarantorContractsResponseDto,
  GuarantorPartyDto,
} from "@/entities/client/guarantor";
import styles from "./sign-flow-modal.module.scss";

interface SignFlowModalProps {
  guarantorRelationshipId: string;
  client: GuarantorPartyDto;
  contracts: GuarantorContractsResponseDto | null;
  contractsLoading: boolean;
  onClose: () => void;
  onCompleted: () => void;
}

export function SignFlowModal({
  guarantorRelationshipId,
  client,
  contracts,
  contractsLoading,
  onClose,
  onCompleted,
}: SignFlowModalProps) {
  const t = useTranslations("clientGuarantor.sign");
  const titles: SignFlowDocTitles = {
    guarantorContract: t("doc.guarantorContract.title"),
    guarantorMainContract: t("doc.guarantorMainContract.title"),
  };
  const flow = useSignFlow({
    guarantorRelationshipId,
    contracts,
    titles,
  });

  const [docOpen, setDocOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !docOpen) onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [docOpen, onClose]);

  const isDone = flow.state === "done";
  const isSigning = flow.state === "signing";
  const fullName =
    client.full_name ||
    [client.last_name, client.first_name].filter(Boolean).join(" ") ||
    client.phone;

  const content = (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <header className={styles.header}>
          <span className={styles.headerSpacer} aria-hidden />
          <h2 className={styles.title}>
            {isDone
              ? t("done.title")
              : t("step.label", {
                  current: flow.currentIndex + 1,
                  total: flow.steps.length,
                })}
          </h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={t("close")}
          >
            <MdClose size={20} aria-hidden />
          </button>
        </header>

        <div className={styles.body}>
          {isDone ? (
            <DoneState fullName={fullName} t={t} onClose={onCompleted} />
          ) : (
            <ActiveStep
              t={t}
              loadingContracts={contractsLoading}
              flow={flow}
              onOpenDoc={() => setDocOpen(true)}
              isSigning={isSigning}
            />
          )}
        </div>
      </div>

      {docOpen && flow.currentStep && (
        <AuthDocViewer
          url={flow.currentStep.file?.file_url ?? flow.currentStep.fallbackUrl}
          title={flow.currentStep.title}
          onClose={() => setDocOpen(false)}
        />
      )}
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}

interface ActiveStepProps {
  t: ReturnType<typeof useTranslations>;
  loadingContracts: boolean;
  flow: ReturnType<typeof useSignFlow>;
  onOpenDoc: () => void;
  isSigning: boolean;
}

function ActiveStep({
  t,
  loadingContracts,
  flow,
  onOpenDoc,
  isSigning,
}: ActiveStepProps) {
  const step = flow.currentStep;
  if (!step) return null;

  return (
    <div className={styles.stepContainer}>
      <div className={styles.stepper} aria-hidden>
        {flow.steps.map((s, i) => (
          <span
            key={s.contractType}
            className={`${styles.stepperBar} ${
              i <= flow.currentIndex ? styles.stepperBarActive : ""
            }`}
          />
        ))}
      </div>

      <div className={styles.stepHeading}>{step.title}</div>
      <div className={styles.stepIntro}>
        {t(`doc.${camelCaseFor(step.contractType)}.intro` as never)}
      </div>

      <button
        type="button"
        className={styles.docPreviewBtn}
        onClick={onOpenDoc}
        disabled={loadingContracts}
      >
        <span className={styles.docPreviewIcon} aria-hidden>
          <MdShield size={20} />
        </span>
        <span className={styles.docPreviewBody}>
          <span className={styles.docPreviewTitle}>
            {t("openDocBtn")}
          </span>
          <span className={styles.docPreviewHint}>
            {t("openDocHint")}
          </span>
        </span>
      </button>

      {flow.error && (
        <p className={styles.error} role="alert">
          {flow.error}
        </p>
      )}

      <button
        type="button"
        className={styles.primaryBtn}
        onClick={flow.signCurrent}
        disabled={isSigning || loadingContracts}
      >
        {isSigning ? (
          <span className={styles.spinner} aria-hidden />
        ) : (
          <>
            <span>
              {flow.currentIndex === flow.steps.length - 1
                ? t("submitFinal")
                : t("submitNext")}
            </span>
            <MdArrowForward size={18} aria-hidden />
          </>
        )}
      </button>
    </div>
  );
}

interface DoneStateProps {
  fullName: string;
  t: ReturnType<typeof useTranslations>;
  onClose: () => void;
}

function DoneState({ fullName, t, onClose }: DoneStateProps) {
  return (
    <div className={styles.doneContainer}>
      <div className={styles.doneCheck} aria-hidden>
        <MdCheck size={32} />
      </div>
      <div className={styles.doneTitle}>{t("done.title")}</div>
      <p className={styles.doneText}>
        {t.rich("done.text", {
          name: () => <strong>{fullName}</strong>,
        })}
      </p>
      <button
        type="button"
        className={styles.primaryBtn}
        onClick={onClose}
      >
        {t("done.cta")}
      </button>
    </div>
  );
}

function camelCaseFor(t: "guarantor_contract" | "guarantor_main_contract") {
  return t === "guarantor_contract"
    ? "guarantorContract"
    : "guarantorMainContract";
}
