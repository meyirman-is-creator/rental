"use client";

import { DocViewerModal } from "@/features/auth/shared/doc-viewer";
import { useContractHtml } from "./hooks/useContractHtml";
import type { ContractInjectData } from "./inject-contract-data";

export interface AuthRegistrationFinishDocViewerProps {
  url: string;
  title: string;
  onClose: () => void;
  /** When provided, HTML is fetched and placeholders are replaced with this data (e.g. for main_contract.html). */
  injectData?: ContractInjectData;
}

export function AuthRegistrationFinishDocViewer({
  url,
  title,
  onClose,
  injectData,
}: AuthRegistrationFinishDocViewerProps) {
  const { injectedHtml, loading, loadError } = useContractHtml({ url, injectData });

  return (
    <DocViewerModal
      url={url}
      title={title}
      onClose={onClose}
      injectedHtml={injectData ? injectedHtml : undefined}
      loading={loading}
      loadError={loadError}
    />
  );
}
