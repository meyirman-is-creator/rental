"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  signGuarantorContract,
  type GuarantorContractFileDto,
  type GuarantorContractStatusDto,
  type GuarantorContractType,
  type GuarantorContractsResponseDto,
} from "@/entities/client/guarantor";
import { GUARANTOR_CONTRACT_HTML_FALLBACK } from "../../../shared/contract-inject/resolve-guarantor-doc-view-url";

export interface SignFlowDocTitles {
  guarantorContract: string;
  guarantorMainContract: string;
}

export interface SignFlowRow {
  contractType: GuarantorContractType;
  title: string;
  /** Прямой URL шаблона договора (с бэкенда). */
  fallbackUrl: string;
  /** Если бэкенд вернул контракты — берём оттуда. */
  file: GuarantorContractFileDto | null;
}

interface UseSignFlowParams {
  guarantorRelationshipId: string;
  contracts: GuarantorContractsResponseDto | null;
  initialContract: GuarantorContractStatusDto;
  titles: SignFlowDocTitles;
  /** HTML-шаблон в /public/docs/html/. Используется если бэкенд URL недоступен. */
  fallbackUrls?: Partial<Record<GuarantorContractType, string>>;
  /** Колбэк после успешной подписи каждого договора — для рефетча данных. */
  onSigned?: (contractType: GuarantorContractType) => void;
}

interface UseSignFlowReturn {
  rows: SignFlowRow[];
  /** [guarantor_contract_signed, main_contract_signed] */
  checks: [boolean, boolean];
  /** Index текущей подписываемой строки или null. */
  signingIndex: number | null;
  error: string | null;
  allChecked: boolean;
  signRow: (index: number) => Promise<void>;
}

export function useSignFlow({
  guarantorRelationshipId,
  contracts,
  initialContract,
  titles,
  fallbackUrls,
  onSigned,
}: UseSignFlowParams): UseSignFlowReturn {
  const [checks, setChecks] = useState<[boolean, boolean]>([
    initialContract.guarantor_contract_signed,
    initialContract.main_contract_signed,
  ]);
  const [signingIndex, setSigningIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setChecks([
      initialContract.guarantor_contract_signed,
      initialContract.main_contract_signed,
    ]);
  }, [
    initialContract.guarantor_contract_signed,
    initialContract.main_contract_signed,
  ]);

  const rows = useMemo<SignFlowRow[]>(() => {
    const fallback = { ...GUARANTOR_CONTRACT_HTML_FALLBACK, ...fallbackUrls };
    return [
      {
        contractType: "guarantor_contract",
        title: titles.guarantorContract,
        fallbackUrl: fallback.guarantor_contract,
        file: contracts?.guarantor_contract ?? null,
      },
      {
        contractType: "guarantor_main_contract",
        title: titles.guarantorMainContract,
        fallbackUrl: fallback.guarantor_main_contract,
        file: contracts?.guarantor_main_contract ?? null,
      },
    ];
  }, [contracts, titles, fallbackUrls]);

  const signRow = useCallback(
    async (index: number) => {
      if (signingIndex !== null) return;
      if (checks[index]) return;
      const row = rows[index];
      if (!row) return;
      setError(null);
      setSigningIndex(index);
      try {
        await signGuarantorContract({
          guarantorRelationshipId,
          contractType: row.contractType,
        });
        setChecks((prev) => {
          const next: [boolean, boolean] = [...prev];
          next[index] = true;
          return next;
        });
        onSigned?.(row.contractType);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setSigningIndex(null);
      }
    },
    [signingIndex, checks, rows, guarantorRelationshipId, onSigned],
  );

  return {
    rows,
    checks,
    signingIndex,
    error,
    allChecked: checks.every(Boolean),
    signRow,
  };
}
