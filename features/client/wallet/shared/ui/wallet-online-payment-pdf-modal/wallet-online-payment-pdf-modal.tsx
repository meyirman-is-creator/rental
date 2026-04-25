"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  TermsPdfViewer,
  TERMS_ONLINE_PAYMENT_PDF,
} from "@/features/client/terms/shared";

export interface WalletOnlinePaymentPdfModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Reuses the terms flow PDF modal (online payment) for the wallet context.
 */
export function WalletOnlinePaymentPdfModal({
  open,
  onClose,
}: WalletOnlinePaymentPdfModalProps) {
  const t = useTranslations("clientTerms");
  return (
    <TermsPdfViewer
      open={open}
      title={t("docs.payment.title")}
      src={TERMS_ONLINE_PAYMENT_PDF}
      onClose={onClose}
    />
  );
}
