"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  GuarantorDocViewer,
  resolveGuarantorDocViewUrl,
  type GuarantorContractInjectData,
} from "../../contract-inject";
import type {
  GuarantorContractType,
  GuarantorContractsResponseDto,
} from "@/entities/client/guarantor";

interface ViewSignedDocProps {
  contractType: GuarantorContractType;
  contracts: GuarantorContractsResponseDto | null;
  /**
   * Если задано — HTML фетчится и заполняется реальными данными
   * (ФИО гаранта, ИИН, ID связи и т.д.). Иначе показываем шаблон во iframe.
   */
  injectData?: GuarantorContractInjectData | null;
  onClose: () => void;
}

export function ViewSignedDoc({
  contractType,
  contracts,
  injectData,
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

  const { url, useInject } = resolveGuarantorDocViewUrl(
    file?.file_url,
    contractType,
  );

  return (
    <GuarantorDocViewer
      url={url}
      title={title}
      injectData={useInject ? injectData ?? null : null}
      onClose={onClose}
    />
  );
}
