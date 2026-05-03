"use client";

import { useCallback, useMemo, useState } from "react";
import {
  signGuarantorContract,
  type GuarantorContractFileDto,
  type GuarantorContractType,
  type GuarantorContractsResponseDto,
} from "@/entities/client/guarantor";

export interface SignFlowDocTitles {
  guarantorContract: string;
  guarantorMainContract: string;
}

export interface SignFlowStep {
  contractType: GuarantorContractType;
  title: string;
  /** Прямой URL шаблона договора (с бэкенда). */
  fallbackUrl: string;
  /** Если бэкенд вернул контракты — берём оттуда. */
  file: GuarantorContractFileDto | null;
}

export type SignFlowState = "idle" | "signing" | "done";

interface UseSignFlowParams {
  guarantorRelationshipId: string;
  contracts: GuarantorContractsResponseDto | null;
  titles: SignFlowDocTitles;
  /** HTML-шаблон в /public/docs/html/. Используется если бэкенд URL недоступен. */
  fallbackUrls?: Partial<Record<GuarantorContractType, string>>;
}

interface UseSignFlowReturn {
  steps: SignFlowStep[];
  currentIndex: number;
  state: SignFlowState;
  error: string | null;
  /** Текущий шаг (если ещё есть). */
  currentStep: SignFlowStep | null;
  signCurrent: () => Promise<void>;
  reset: () => void;
}

const DEFAULT_FALLBACK: Record<GuarantorContractType, string> = {
  guarantor_contract: "/docs/html/warranty_agreement_new.html",
  guarantor_main_contract: "/docs/html/main_contract_for_guarantee.html",
};

export function useSignFlow({
  guarantorRelationshipId,
  contracts,
  titles,
  fallbackUrls,
}: UseSignFlowParams): UseSignFlowReturn {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [state, setState] = useState<SignFlowState>("idle");
  const [error, setError] = useState<string | null>(null);

  const steps = useMemo<SignFlowStep[]>(() => {
    const fallback = { ...DEFAULT_FALLBACK, ...fallbackUrls };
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

  const signCurrent = useCallback(async () => {
    const step = steps[currentIndex];
    if (!step || state === "signing") return;
    setError(null);
    setState("signing");
    try {
      await signGuarantorContract({
        guarantorRelationshipId,
        contractType: step.contractType,
      });
      const next = currentIndex + 1;
      if (next >= steps.length) {
        setState("done");
      } else {
        setCurrentIndex(next);
        setState("idle");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setState("idle");
    }
  }, [steps, currentIndex, state, guarantorRelationshipId]);

  const reset = useCallback(() => {
    setCurrentIndex(0);
    setState("idle");
    setError(null);
  }, []);

  const currentStep =
    state === "done" ? null : steps[currentIndex] ?? null;

  return {
    steps,
    currentIndex,
    state,
    error,
    currentStep,
    signCurrent,
    reset,
  };
}
