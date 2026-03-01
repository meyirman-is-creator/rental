"use client";

import { DocViewerModal } from "@/shared/ui/doc-viewer-modal";

export function AuthRegistrationChangeEmailDocViewer({
  url,
  title,
  onClose,
}: {
  url: string;
  title: string;
  onClose: () => void;
}) {
  return <DocViewerModal url={url} title={title} onClose={onClose} />;
}
