"use client";

import { useCallback, useState } from "react";
import {
  downloadMechanicInspectionContract,
  type MechanicInspectionContractInfo,
} from "@/entities/mechanic/inspection/list";

interface UseDownloadContractResult {
  /** contract_type договора, который сейчас качается, либо null. */
  downloadingType: string | null;
  /** Сообщение о последней ошибке скачивания, либо null. */
  error: string | null;
  /** Запустить скачивание HTML-файла договора. */
  download: (contract: MechanicInspectionContractInfo) => Promise<void>;
}

// User-action: скачать договор осмотра в файл. Прячет за собой inspectionId,
// pending-state конкретного contract_type (для дизейбла кнопки-Download) и
// текст ошибки для inline-подсказки.
export function useDownloadContract(
  inspectionId: string,
): UseDownloadContractResult {
  const [downloadingType, setDownloadingType] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const download = useCallback(
    async (contract: MechanicInspectionContractInfo) => {
      setError(null);
      setDownloadingType(contract.contract_type);
      try {
        await downloadMechanicInspectionContract(
          inspectionId,
          contract.contract_type,
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setDownloadingType(null);
      }
    },
    [inspectionId],
  );

  return { downloadingType, error, download };
}
