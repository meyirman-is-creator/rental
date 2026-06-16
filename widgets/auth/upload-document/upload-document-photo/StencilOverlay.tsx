"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { StencilConfig } from "@/shared/types/stencil";
import { StencilOverlay as BaseStencilOverlay } from "@/shared/ui/stencil-overlay";

interface StencilOverlayProps {
  stencil?: StencilConfig | null;
  visible: boolean;
}

// Тонкая обёртка над shared-`StencilOverlay`: подставляет
// auth-локализацию подсказки, остальной API совпадает.
export function StencilOverlay(props: StencilOverlayProps) {
  const t = useTranslations("authUploadDocumentPhoto");
  return <BaseStencilOverlay {...props} instruction={t("stencilInstruction")} />;
}
