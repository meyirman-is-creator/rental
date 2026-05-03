"use client";

import React from "react";
import { GuarantorDocViewerModal } from "./ui/guarantor-doc-viewer-modal";
import { useGuarantorContractHtml } from "./use-guarantor-contract-html";
import type { GuarantorContractInjectData } from "./inject-guarantor-data";

interface GuarantorDocViewerProps {
  url: string;
  title: string;
  /**
   * Если задано и URL ведёт на наш HTML-шаблон — фетчим, подставляем
   * плейсхолдеры и рендерим напрямую (как azv-webview).
   *
   * Если null/undefined — для HTML фетчим без подстановки и рендерим как есть;
   * для не-HTML (PDF) — фолбэк во iframe внутри того же fullscreen-модала.
   */
  injectData?: GuarantorContractInjectData | null;
  onClose: () => void;
}

function pdfEmbedSrcDoc(url: string): string {
  const src = escapeHtmlAttribute(url);
  return `<!DOCTYPE html><html style="height:100%"><head><meta charset="utf-8"></head><body style="margin:0;height:100%"><iframe src="${src}" title="document" style="width:100%;height:100%;border:none;display:block;min-height:100%"></iframe></body></html>`;
}

export function GuarantorDocViewer({
  url,
  title,
  injectData,
  onClose,
}: GuarantorDocViewerProps) {
  const isHtml = /\.html(?:\?|#|$)/i.test(url);

  const { html, loading, loadError } = useGuarantorContractHtml({
    url,
    enabled: isHtml,
    injectData: injectData ?? null,
  });

  if (!isHtml) {
    // PDF и прочие не-HTML — показываем во iframe внутри того же модала.
    return (
      <GuarantorDocViewerModal
        title={title}
        injectedHtml={pdfEmbedSrcDoc(url)}
        loading={false}
        loadError={false}
        onClose={onClose}
      />
    );
  }

  return (
    <GuarantorDocViewerModal
      title={title}
      injectedHtml={html}
      loading={loading}
      loadError={loadError}
      onClose={onClose}
    />
  );
}

function escapeHtmlAttribute(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}
