"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { AuthDocViewer } from "@/features/auth/shared/doc-viewer";
import type {
  GuarantorContractType,
  GuarantorContractsResponseDto,
} from "@/entities/client/guarantor";

const FALLBACK: Record<GuarantorContractType, string> = {
  guarantor_contract: "/docs/html/warranty_agreement_new.html",
  guarantor_main_contract: "/docs/html/main_contract_for_guarantee.html",
};

interface ViewSignedDocProps {
  contractType: GuarantorContractType;
  contracts: GuarantorContractsResponseDto | null;
  onClose: () => void;
}

export function ViewSignedDoc({
  contractType,
  contracts,
  onClose,
}: ViewSignedDocProps) {
  const t = useTranslations("clientGuarantor.sign");
  const file =
    contractType === "guarantor_contract"
      ? contracts?.guarantor_contract ?? null
      : contracts?.guarantor_main_contract ?? null;

  const title =
    contractType === "guarantor_contract"
      ? t("doc.guarantorContract.title")
      : t("doc.guarantorMainContract.title");

  return (
    <AuthDocViewer
      url={file?.file_url ?? FALLBACK[contractType]}
      title={title}
      onClose={onClose}
    />
  );
}
