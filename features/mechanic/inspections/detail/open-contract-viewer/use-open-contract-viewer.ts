"use client";

import { useCallback, useMemo, useState } from "react";
import type { MechanicInspectionContractInfo } from "@/entities/mechanic/inspection/list";
import {
  inspectionContractSource,
  type MechanicDocumentSource,
} from "@/features/mechanic/terms/shared";

interface UseOpenContractViewerResult {
  /** Открытый в viewer'е договор, либо null. */
  openContract: MechanicInspectionContractInfo | null;
  /** Источник HTML договора для MechanicDocumentViewer. */
  openSource: MechanicDocumentSource | null;
  /** Открыть viewer для конкретного договора (только если can_download). */
  open: (contract: MechanicInspectionContractInfo) => void;
  /** Закрыть viewer. */
  close: () => void;
}

// User-action: открыть/закрыть просмотр HTML договора осмотра во встроенном
// viewer'е. Отдельно от useDownloadContract — открытие никогда не совпадает
// со скачиванием и логически независимо.
export function useOpenContractViewer(
  inspectionId: string,
): UseOpenContractViewerResult {
  const [openContract, setOpenContract] =
    useState<MechanicInspectionContractInfo | null>(null);

  const open = useCallback(
    (contract: MechanicInspectionContractInfo) => {
      if (!contract.can_download) return;
      setOpenContract(contract);
    },
    [],
  );

  const close = useCallback(() => setOpenContract(null), []);

  const openSource = useMemo<MechanicDocumentSource | null>(() => {
    if (!openContract) return null;
    return inspectionContractSource(inspectionId, openContract.contract_type);
  }, [inspectionId, openContract]);

  return { openContract, openSource, open, close };
}
