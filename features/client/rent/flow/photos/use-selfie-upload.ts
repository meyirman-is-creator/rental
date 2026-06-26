"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { NativeCamera } from "@/shared/utils/native-camera";
import { SELFIE_WITH_DOCUMENT_STENCIL } from "@/shared/constants/camera-stencils";
import type { StencilConfig } from "@/shared/types/stencil";
import {
  uploadRentPhotos,
  setRentError,
  setRentPending,
  setRentState,
  type PhotoPhase,
} from "@/entities/client/rent/flow";

export function useSelfieUpload(args: {
  rentalId: string;
  phase: PhotoPhase;
  photoTitle?: string;
  onUploadDone?: () => void;
}) {
  const dispatch = useDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeStencil, setActiveStencil] = useState<StencilConfig | null>(null);
  const [lastPreviewUrl, setLastPreviewUrl] = useState<string | null>(null);
  const lastPreviewRef = useRef<string | null>(null);
  // Колбэк лока кладём в ref, чтобы sendFiles не тянул в зависимости
  // identity `args.onUploadDone` и всегда видел самую свежую lockHere.
  const onUploadDoneRef = useRef<typeof args.onUploadDone>(args.onUploadDone);
  onUploadDoneRef.current = args.onUploadDone;

  const clearStencilSoon = useCallback(() => {
    setTimeout(() => setActiveStencil(null), 120);
  }, []);

  const setPreview = useCallback((file: File | null) => {
    if (lastPreviewRef.current) {
      URL.revokeObjectURL(lastPreviewRef.current);
      lastPreviewRef.current = null;
    }
    if (file) {
      const url = URL.createObjectURL(file);
      lastPreviewRef.current = url;
      setLastPreviewUrl(url);
    } else {
      setLastPreviewUrl(null);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (lastPreviewRef.current) {
        URL.revokeObjectURL(lastPreviewRef.current);
        lastPreviewRef.current = null;
      }
    };
  }, []);

  const sendFiles = useCallback(
    async (files: File[], overwriteSelfie = false) => {
      if (!files.length) return null;
      setPending(true);
      setError(null);
      dispatch(setRentPending({ rentalId: args.rentalId, pending: true }));
      try {
        const fresh = await uploadRentPhotos(args.rentalId, {
          phase: args.phase,
          category: "selfie",
          files,
          overwriteSelfie,
        });
        // Лочим UI-позицию ДО dispatch — иначе свежий next_step
        // моментально утаскивает пользователя на следующий шаг и он
        // не успевает увидеть превью селфи.
        onUploadDoneRef.current?.();
        dispatch(setRentState({ rentalId: args.rentalId, data: fresh }));
        setPreview(files[0]);
        return fresh;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "upload_failed";
        setError(msg);
        dispatch(setRentError({ rentalId: args.rentalId, error: msg }));
        return null;
      } finally {
        setPending(false);
        dispatch(setRentPending({ rentalId: args.rentalId, pending: false }));
      }
    },
    [args, dispatch, setPreview],
  );

  const captureAndUpload = useCallback(async () => {
    const stencil = SELFIE_WITH_DOCUMENT_STENCIL;
    const prefix = `${args.phase}_selfie`;

    if (!NativeCamera.isAvailable()) {
      return { kind: "fallback" as const };
    }

    setActiveStencil(stencil);
    let base64: string[] = [];
    try {
      base64 = await NativeCamera.captureMultiplePhotos(
        1,
        1,
        "front",
        stencil,
        args.photoTitle,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      clearStencilSoon();
      return { kind: "fallback" as const };
    }
    clearStencilSoon();

    if (!base64.length) return { kind: "empty" as const };
    const files = NativeCamera.base64ArrayToFiles(base64, prefix);
    const res = await sendFiles(files, false);
    return { kind: "done" as const, res };
  }, [args.phase, args.photoTitle, clearStencilSoon, sendFiles]);

  const reshootSelfie = useCallback(async () => {
    const stencil = SELFIE_WITH_DOCUMENT_STENCIL;
    const prefix = `${args.phase}_selfie`;

    if (!NativeCamera.isAvailable()) {
      return { kind: "fallback" as const, overwriteSelfie: true };
    }

    setActiveStencil(stencil);
    try {
      const base64 = await NativeCamera.captureMultiplePhotos(
        1,
        1,
        "front",
        stencil,
        args.photoTitle,
      );
      clearStencilSoon();
      if (!base64.length) return { kind: "empty" as const };
      const files = NativeCamera.base64ArrayToFiles(base64, prefix);
      const res = await sendFiles(files, true);
      return { kind: "done" as const, res };
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      clearStencilSoon();
      return { kind: "fallback" as const, overwriteSelfie: true };
    }
  }, [args.phase, args.photoTitle, clearStencilSoon, sendFiles]);

  const uploadPicked = useCallback(
    async (picked: File[], overwriteSelfie = false) =>
      sendFiles(picked, overwriteSelfie),
    [sendFiles],
  );

  return {
    captureAndUpload,
    reshootSelfie,
    uploadPicked,
    pending,
    error,
    activeStencil,
    lastPreviewUrl,
  };
}
