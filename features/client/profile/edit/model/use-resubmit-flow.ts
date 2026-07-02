"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchMe } from "@/entities/auth/session";
import { updateMeCachePartial } from "@/entities/auth/session";
import {
  getMyApplication,
  type Application,
  type ApplicationDocumentRejection,
  type KycDocumentField,
} from "@/entities/auth/me";
import { patchUploadDocumentFiles } from "@/entities/auth/kyc";
import { useProfileData } from "@/features/client/profile";
import { useAppDispatch } from "@/shared/lib/hooks";
import { compressImage } from "@/shared/utils/compressImage";

type UploadResult = "ok" | "error";

interface UseResubmitFlowResult {
  /** Пользователь ещё загружается. */
  loading: boolean;
  /** Актуальный список отклонённых документов. Пуст — либо всё перезалито, либо реджектов не было. */
  rejections: ApplicationDocumentRejection[];
  /** Актуальная заявка — нужна page-layer'у, чтобы вытащить URL текущих файлов. */
  application: Application | null;
  /** Множество documentKey'ев, которые сейчас грузятся. */
  pending: Set<KycDocumentField>;
  /** Последняя ошибка загрузки (текст i18n-ключа НЕ включаем — только флаг). */
  error: string | null;
  /**
   * Все reject'ы сняты после хотя бы одной успешной загрузки в текущей сессии.
   * Отличает «нечего перезаливать с самого начала» от «всё готово».
   */
  isDone: boolean;
  /** Перезагрузить один документ (compress → PATCH → refetch → обновить кэш middleware). */
  upload: (documentKey: KycDocumentField, file: File) => Promise<UploadResult>;
}

export function useResubmitFlow(): UseResubmitFlowResult {
  const dispatch = useAppDispatch();
  const { user, status, application: initialApplication, applicationLoading } =
    useProfileData();

  const [application, setApplication] = useState<Application | null>(
    initialApplication,
  );
  const [pending, setPending] = useState<Set<KycDocumentField>>(
    () => new Set(),
  );
  const [error, setError] = useState<string | null>(null);
  const uploadedOnceRef = useRef(false);

  // Синхронизируем локальный snapshot с тем, что вернул useProfileData().
  // useProfileData вызывает getMyApplication один раз на маунте — после
  // патча мы будем перевызывать его вручную и класть результат сюда.
  useEffect(() => {
    setApplication(initialApplication);
  }, [initialApplication]);

  const rejections = user?.application?.documentRejections ?? [];

  const upload = useCallback<UseResubmitFlowResult["upload"]>(
    async (documentKey, file) => {
      setError(null);
      setPending((prev) => {
        const next = new Set(prev);
        next.add(documentKey);
        return next;
      });

      try {
        const payload = file.type.startsWith("image/")
          ? await compressImage(file)
          : file;
        await patchUploadDocumentFiles(
          { [documentKey]: payload },
          { overwrite: true },
        );

        // Refetch: user/me — источник documentRejections + URL'ы,
        // getMyApplication — обновление превью в карточках (drivers_license/selfie_with_license).
        const [, freshApp] = await Promise.all([
          dispatch(fetchMe()).unwrap().catch(() => null),
          getMyApplication().catch(() => null),
        ]);
        setApplication(freshApp);

        // Синхронизация middleware-кэша: `role` мог поменяться (REJECTFIRSTDOC → PENDINGTOFIRST),
        // на следующей навигации middleware не должен принимать решение по устаревшей роли.
        try {
          updateMeCachePartial({});
        } catch {
          // no-op — updateMeCachePartial безопасен без прав на cookie (SSR/prerender)
        }

        uploadedOnceRef.current = true;
        return "ok";
      } catch {
        setError("upload_failed");
        return "error";
      } finally {
        setPending((prev) => {
          const next = new Set(prev);
          next.delete(documentKey);
          return next;
        });
      }
    },
    [dispatch],
  );

  const loading =
    (!user && status === "loading") || (applicationLoading && !application);

  const isDone = uploadedOnceRef.current && rejections.length === 0;

  return {
    loading,
    rejections,
    application,
    pending,
    error,
    isDone,
    upload,
  };
}
