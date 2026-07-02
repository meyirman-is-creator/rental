"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { NativeCamera } from "@/shared/utils/native-camera";
import { MECHANIC_SELFIE_STENCIL } from "@/shared/constants/camera-stencils";
import type { StencilConfig } from "@/shared/types/stencil";
import {
  uploadPhotos,
  type PatchPhotosResult,
  type PhotoCategory,
  type PhotoPhase,
} from "@/entities/mechanic/inspection/flow";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setInspectionState } from "@/entities/mechanic/inspection/flow";

// Шаг загрузки фото: открыть камеру (нативную или fallback на input),
// собрать File[], PATCH /photos одной формой, положить свежий state
// (с обновлённым checklist) в slice. Стенсил и его подсказка живут
// в этом хуке, чтобы оба варианта (native + browser-fallback) шли через
// одну точку и одинаково апдейтили Redux.

// Дефолтный таймаут `pushFiles` — 60 c. С хорошим соединением аплоад
// одного фото занимает 1-3 c; 60 c — верхняя граница для 3G/edge,
// дальше шансов на успех уже нет и логичнее сообщить об ошибке, чем
// бесконечно крутить лоадер. Компонент может переопределить через
// `pushFiles(..., { timeoutMs })`.
const DEFAULT_PUSH_TIMEOUT_MS = 60000;

class UploadTimeoutError extends Error {
  constructor(timeoutMs: number) {
    super(`upload timeout after ${timeoutMs}ms`);
    this.name = "UploadTimeoutError";
  }
}

type CameraType = "front" | "back";

const CAMERA_BY_CATEGORY: Record<PhotoCategory, CameraType> = {
  selfie: "front",
  exterior: "back",
  interior: "back",
  damage_exterior: "back",
  damage_interior: "back",
};

// Категории «фото объекта» (кузов/салон) идут без рамки — там нужна
// только подпись с заголовком окна. Селфи — овал лица.
function stencilFor(category: PhotoCategory): StencilConfig | undefined {
  if (category === "selfie") return MECHANIC_SELFIE_STENCIL;
  return undefined;
}

export function useUploadStep(args: {
  rentalId: string;
  phase: PhotoPhase;
  category: PhotoCategory;
  /** Сколько ещё нужно для прохождения шага (need - have). 0 если шаг
   * уже закрыт, но механик хочет догрузить фото повреждения. */
  remaining: number;
  /** Подпись окна камеры в native webview. */
  photoTitle?: string;
  /** Колбэк после каждого успешного PATCH /photos. Используется
   * экранным шагом, чтобы зафиксировать UI-позицию степпера и не
   * улететь вперёд, пока механик смотрит превью. */
  onUploadDone?: () => void;
}) {
  const dispatch = useAppDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Текущий стенсил, который рендерит `PhotoStep` поверх WebView, пока
  // ждём ответ от native bridge. После `await` сбрасываем через таймаут
  // (см. `clearStencilSoon`) — копируем UX webview-проекта: 120 мс
  // на «увидеть 100%», потом снять оверлей.
  const [activeStencil, setActiveStencil] = useState<StencilConfig | null>(null);
  // Локальный blob-URL последнего успешно отправленного фото. Бэк
  // в `InspectionState` URL не возвращает (только счётчики), поэтому
  // превью «вот что вы только что сняли» делаем сами — `URL.createObjectURL`
  // на первый File из последнего пуша и `revokeObjectURL` при замене.
  const [lastPreviewUrl, setLastPreviewUrl] = useState<string | null>(null);
  const lastPreviewRef = useRef<string | null>(null);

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

  // Не оставляем ObjectURL висеть после ухода со страницы.
  useEffect(() => {
    return () => {
      if (lastPreviewRef.current) {
        URL.revokeObjectURL(lastPreviewRef.current);
        lastPreviewRef.current = null;
      }
    };
  }, []);

  const sendFiles = useCallback(
    async (
      files: File[],
      overwriteSelfie = false,
      slot?: { name: string; index: number },
    ) => {
      if (!files.length) return null;
      setPending(true);
      setError(null);
      try {
        const res: PatchPhotosResult = await uploadPhotos(args.rentalId, {
          phase: args.phase,
          category: args.category,
          files,
          overwriteSelfie,
          slot,
        });
        // ВАЖНО: лочим до dispatch. Иначе порядок будет:
        //   1) dispatch -> serverNext меняется
        //   2) useEffect в useStepperPosition сбрасывает override
        //   3) lockHere() ставит lockedRef и пишет override = ужеНовыйServerNext
        // — экран успеет дёрнуться на следующий шаг.
        // Лок до dispatch фиксирует «текущий» шаг (старый serverNext),
        // и последующий dispatch уже не двигает UI.
        args.onUploadDone?.();
        dispatch(setInspectionState(res.state));
        // Превью только после успешного PATCH — нет смысла показывать
        // фото, которое бэк не принял. Берём первый файл из пачки;
        // для selfie это и есть единственный кадр, для exterior/interior
        // — последний из догруженных (механик видит «вот что доехало»).
        setPreview(files[0]);
        return res;
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        setError(msg);
        return null;
      } finally {
        setPending(false);
      }
    },
    [args.rentalId, args.phase, args.category, dispatch, setPreview],
  );

  // captureAndUpload: основная кнопка «Сфотографировать» / «Добавить ещё».
  // По умолчанию — фаза «снять столько, сколько ещё нужно». Опц. `count`
  // используется в exterior-шаге (1 кадр на ракурс). `slot` шлётся
  // отдельным multipart-полем в PATCH; бэк по нему отличит, какая
  // именно кнопка снята, и вернёт это в `state.checklist[…].slots`.
  const captureAndUpload = useCallback(
    async (opts?: {
      count?: number;
      slot?: { name: string; index: number };
    }) => {
      const fixed = opts?.count;
      const min = fixed ?? Math.max(1, args.remaining);
      const max = fixed ?? (args.category === "selfie" ? 1 : 20);
      const stencil = stencilFor(args.category);
      const prefix = `${args.phase}_${args.category}`;

      if (!NativeCamera.isAvailable()) {
        // Браузерный режим — нативки нет, пусть PhotoStep дернёт скрытый
        // <input type=file capture>. Возвращаем сигнал «нужен fallback».
        return { kind: "fallback" as const };
      }

      setActiveStencil(stencil ?? null);
      let base64: string[] = [];
      try {
        base64 = await NativeCamera.captureMultiplePhotos(
          min,
          max,
          CAMERA_BY_CATEGORY[args.category],
          stencil,
          args.photoTitle,
        );
      } catch (e) {
        // Native bridge упал — даём шанс выбрать через input.
        setError(e instanceof Error ? e.message : String(e));
        clearStencilSoon();
        return { kind: "fallback" as const };
      }
      clearStencilSoon();

      if (!base64.length) return { kind: "empty" as const };
      const files = NativeCamera.base64ArrayToFiles(base64, prefix);
      const res = await sendFiles(files, false, opts?.slot);
      return { kind: "done" as const, res };
    },
    [
      args.category,
      args.phase,
      args.photoTitle,
      args.remaining,
      clearStencilSoon,
      sendFiles,
    ],
  );

  // captureOnly: только этап камеры. Возвращает File[] и НЕ ждёт PATCH.
  // Используется в exterior, где аплоад идёт fire-and-forget — пока
  // прошлая фотка летит на бэк, механик может уже снимать следующий
  // ракурс. PATCH (`sendFiles`) дёргается потребителем отдельно.
  const captureOnly = useCallback(
    async (opts?: {
      count?: number;
    }): Promise<
      | { kind: "done"; files: File[] }
      | { kind: "fallback" }
      | { kind: "empty" }
    > => {
      const fixed = opts?.count;
      const min = fixed ?? Math.max(1, args.remaining);
      const max = fixed ?? (args.category === "selfie" ? 1 : 20);
      const stencil = stencilFor(args.category);
      const prefix = `${args.phase}_${args.category}`;

      if (!NativeCamera.isAvailable()) {
        return { kind: "fallback" };
      }

      setActiveStencil(stencil ?? null);
      let base64: string[] = [];
      try {
        base64 = await NativeCamera.captureMultiplePhotos(
          min,
          max,
          CAMERA_BY_CATEGORY[args.category],
          stencil,
          args.photoTitle,
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        clearStencilSoon();
        return { kind: "fallback" };
      }
      clearStencilSoon();

      if (!base64.length) return { kind: "empty" };
      const files = NativeCamera.base64ArrayToFiles(base64, prefix);
      return { kind: "done", files };
    },
    [
      args.category,
      args.phase,
      args.photoTitle,
      args.remaining,
      clearStencilSoon,
    ],
  );

  // pushFiles: только PATCH /photos. Не трогает pending — лоадер
  // живёт в потребителе (per-slot Set), несколько уплоадов могут
  // лететь параллельно. Возвращает успех/неуспех.
  //
  // opts.timeoutMs — если бэк/сеть висят, отдаём наверх ошибку через
  // Promise.race с таймером. Реальный HTTP-запрос остаётся в fly
  // (мы его не aborts'им), но результат уже не влияет на UI.
  const pushFiles = useCallback(
    async (
      files: File[],
      slot?: { name: string; index: number },
      opts?: { timeoutMs?: number },
    ): Promise<boolean> => {
      if (!files.length) return false;
      const timeoutMs = opts?.timeoutMs ?? DEFAULT_PUSH_TIMEOUT_MS;
      let timer: ReturnType<typeof setTimeout> | null = null;
      try {
        const uploadPromise = uploadPhotos(args.rentalId, {
          phase: args.phase,
          category: args.category,
          files,
          overwriteSelfie: false,
          slot,
        });
        const res = await new Promise<Awaited<typeof uploadPromise>>(
          (resolve, reject) => {
            timer = setTimeout(
              () => reject(new UploadTimeoutError(timeoutMs)),
              timeoutMs,
            );
            uploadPromise.then(resolve, reject);
          },
        );
        // Лок UI-позиции степпера до dispatch, иначе новый next_step
        // утаскивает фронт вперёд (та же причина, что в sendFiles).
        args.onUploadDone?.();
        dispatch(setInspectionState(res.state));
        setPreview(files[0]);
        return true;
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        return false;
      } finally {
        if (timer) clearTimeout(timer);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [args.rentalId, args.phase, args.category, dispatch, setPreview],
  );

  // Для перезаписи селфи — передаём overwrite_selfie=true.
  const reshootSelfie = useCallback(async () => {
    if (args.category !== "selfie") return null;
    const stencil = stencilFor("selfie");

    if (!NativeCamera.isAvailable()) {
      return { kind: "fallback" as const, overwriteSelfie: true };
    }

    setActiveStencil(stencil ?? null);
    try {
      const base64 = await NativeCamera.captureMultiplePhotos(
        1,
        1,
        "front",
        stencil,
        args.photoTitle,
      );
      clearStencilSoon();
      const files = NativeCamera.base64ArrayToFiles(
        base64,
        `${args.phase}_${args.category}`,
      );
      const res = await sendFiles(files, true);
      return { kind: "done" as const, res };
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      clearStencilSoon();
      return { kind: "fallback" as const, overwriteSelfie: true };
    }
  }, [args.category, args.phase, args.photoTitle, clearStencilSoon, sendFiles]);

  // Обработчик скрытого <input type=file>. Тот же PATCH-маршрут, что
  // и нативная съёмка — отличается только источником File[]. `slot`
  // пробрасывается, чтобы фолбэк-загрузка ракурса тоже несла его имя
  // и индекс на бэк.
  const uploadPicked = useCallback(
    async (
      picked: File[],
      overwriteSelfie = false,
      slot?: { name: string; index: number },
    ) => sendFiles(picked, overwriteSelfie, slot),
    [sendFiles],
  );

  return {
    captureAndUpload,
    captureOnly,
    pushFiles,
    reshootSelfie,
    uploadPicked,
    pending,
    error,
    activeStencil,
    lastPreviewUrl,
  };
}
