"use client";

import { useCallback, useState } from "react";
import {
  inviteGuarantor,
  remindSentGuarantorRequest,
  revokeSentGuarantorRequest,
  type InviteGuarantorRequestDto,
  type InviteGuarantorResponseDto,
} from "@/entities/client/guarantor";

interface UseInviteGuarantorState {
  inviting: boolean;
  pendingId: string | null;
  pendingKind: "revoke" | "remind" | null;
  error: string | null;
  invite: (
    payload: InviteGuarantorRequestDto,
  ) => Promise<InviteGuarantorResponseDto | null>;
  revoke: (id: string) => Promise<boolean>;
  remind: (id: string) => Promise<boolean>;
  resetError: () => void;
}

export function useInviteGuarantor(): UseInviteGuarantorState {
  const [inviting, setInviting] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [pendingKind, setPendingKind] = useState<
    "revoke" | "remind" | null
  >(null);
  const [error, setError] = useState<string | null>(null);

  const invite = useCallback(
    async (
      payload: InviteGuarantorRequestDto,
    ): Promise<InviteGuarantorResponseDto | null> => {
      setInviting(true);
      setError(null);
      try {
        return await inviteGuarantor(payload);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        return null;
      } finally {
        setInviting(false);
      }
    },
    [],
  );

  const revoke = useCallback(async (id: string): Promise<boolean> => {
    setPendingId(id);
    setPendingKind("revoke");
    setError(null);
    try {
      await revokeSentGuarantorRequest(id);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return false;
    } finally {
      setPendingId(null);
      setPendingKind(null);
    }
  }, []);

  const remind = useCallback(async (id: string): Promise<boolean> => {
    setPendingId(id);
    setPendingKind("remind");
    setError(null);
    try {
      await remindSentGuarantorRequest(id);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return false;
    } finally {
      setPendingId(null);
      setPendingKind(null);
    }
  }, []);

  return {
    inviting,
    pendingId,
    pendingKind,
    error,
    invite,
    revoke,
    remind,
    resetError: () => setError(null),
  };
}
