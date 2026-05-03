"use client";

import { useEffect, useState } from "react";
import { fetchGuarantorContracts } from "../api/get-guarantor-contracts";
import type { GuarantorContractsResponseDto } from "../model/types";

interface UseGuarantorContractsState {
  contracts: GuarantorContractsResponseDto | null;
  loading: boolean;
  error: string | null;
}

export function useGuarantorContracts(): UseGuarantorContractsState {
  const [contracts, setContracts] =
    useState<GuarantorContractsResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchGuarantorContracts()
      .then((data) => {
        if (cancelled) return;
        setContracts(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unknown error");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { contracts, loading, error };
}
