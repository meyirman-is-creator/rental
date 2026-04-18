"use client";

import { DocViewerModal } from "@/features/auth/shared/doc-viewer";

const CONSENT_DOC_URL = "/docs/html/consent_to_the_processing_of_personaldata.html";

export function UploadDocumentConsentDocViewer({
  title,
  onClose,
  url = CONSENT_DOC_URL,
}: {
  title: string;
  onClose: () => void;
  url?: string;
}) {
  return <DocViewerModal url={url} title={title} onClose={onClose} />;
}
