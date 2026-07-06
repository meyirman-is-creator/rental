"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type RefObject,
} from "react";
import type { PhotoPhase, RentalChecklist } from "@/entities/client/rent/flow";
import {
  invalidateRentOverview,
  useRentOverviewData,
} from "@/entities/client/rent/overview";
import { useSlotUpload } from "@/features/client/rent/flow/photos/use-slot-upload";
import type { MyPhotoItem } from "@/widgets/client/rent/flow";
import { getImageUrl } from "@/shared/utils/imageUtils";

const SLOT_URL_RE = /\/slot_([a-z0-9_-]+?)_(\d+)\//;
function extractSlot(url: string): { name: string; index: number } | null {
  const m = url.replace(/\\/g, "/").match(SLOT_URL_RE);
  if (!m) return null;
  return { name: m[1], index: parseInt(m[2], 10) };
}

export interface PhotoSlotDef {
  key: string;
}

export interface UsePhotoSlotsArgs {
  rentalId: string;
  phase: PhotoPhase;
  /** Ключ checklist для базовых фото: `before_exterior`, `after_interior` и т.п. */
  baseKey: string;
  /** Ключ checklist для damage-фото. */
  damageKey: string;
  /** Категория для useSlotUpload: `exterior`/`interior`. */
  baseCategory: "exterior" | "interior";
  /** Категория для useSlotUpload: `damage_exterior`/`damage_interior`. */
  damageCategory: "damage_exterior" | "damage_interior";
  /** Список слотов кузова/салона (ключи стабильны). */
  baseSlots: readonly PhotoSlotDef[];
  /** Лимит damage-слотов (обычно 6). */
  damageLimit: number;
  /** Сегмент URL, по которому фильтруются base-фото overview: `car`/`interior`. */
  urlSegmentBase: string;
  /** Сегмент URL для damage-фото. */
  urlSegmentDamage: string;
  /** Заголовок для стенсиля/капчер-лейбла базовой съёмки. */
  photoTitle: string;
  /** Заголовок для стенсиля damage-съёмки. */
  damagePhotoTitle: string;
  /** i18n-лейбл слота по ключу — `tPhoto(exterior.slots.<key>)` и т.п. */
  slotLabel: (slotKey: string) => string;
  /** Fallback-лейбл когда `extractSlot` не смог распарсить URL. */
  fallbackSlotLabel: string;
  /** i18n-лейбл damage-элемента: `${captureTitle} ${n}`. */
  damageLabel: (n: number) => string;
  checklist: RentalChecklist | undefined;
  onUploadDone?: () => void;
  /**
   * Ref на скрытый `<input type="file">` для fallback-пути (когда нативная
   * камера недоступна). Живёт в компоненте, чтобы React Compiler не
   * жаловался на возврат ref из хука.
   */
  fallbackInputRef: RefObject<HTMLInputElement | null>;
}

type Kind = "base" | "damage";

// Дебаунс инвалидации `/overview` — при быстрой серии успешных
// фото-загрузок вместо N рефетчей делаем один в конце окна.
const OVERVIEW_INVALIDATE_DEBOUNCE_MS = 400;

/**
 * Общий state-machine для photo-шагов rent-флоу (exterior/interior).
 * Управляет slot-upload, retry, fallback file picker и viewer'ом.
 * UI отдельно — см. `widgets/client/rent/flow/{car-slots-grid,damage-strip}`.
 */
export function usePhotoSlots(args: UsePhotoSlotsArgs) {
  const {
    rentalId,
    phase,
    baseKey,
    damageKey,
    baseCategory,
    damageCategory,
    baseSlots,
    damageLimit,
    urlSegmentBase,
    urlSegmentDamage,
    photoTitle,
    damagePhotoTitle,
    slotLabel,
    fallbackSlotLabel,
    damageLabel,
    checklist,
    onUploadDone,
    fallbackInputRef,
  } = args;

  const baseTotal = baseSlots.length;

  const checklistMap = checklist as unknown as
    | Record<string, { have: number; need: number; ok: boolean; slots: string[] }>
    | undefined;
  const baseEntry = checklistMap?.[baseKey];
  const damageEntry = checklistMap?.[damageKey];

  const baseServerSlots = baseEntry?.slots ?? [];
  const damageServerSlots = damageEntry?.slots ?? [];

  const [localBaseDone, setLocalBaseDone] = useState<Set<string>>(new Set());
  const [localDamageDone, setLocalDamageDone] = useState<Set<string>>(new Set());

  const baseSlotSet = new Set<string>([...baseServerSlots, ...localBaseDone]);
  const damageSlotSet = new Set<string>([...damageServerSlots, ...localDamageDone]);

  const baseLegacyExtra = Math.max(
    0,
    Math.min(baseEntry?.have ?? 0, baseTotal) - baseSlotSet.size,
  );
  const damageLegacyExtra = Math.max(
    0,
    Math.min(damageEntry?.have ?? 0, damageLimit) - damageSlotSet.size,
  );

  const baseDoneCount = Math.min(baseEntry?.have ?? 0, baseTotal);
  const baseRemaining = Math.max(0, baseTotal - baseDoneCount);
  const damageDone = Math.min(damageEntry?.have ?? 0, damageLimit);
  const damageRemaining = Math.max(0, damageLimit - damageDone);

  const { data: overview } = useRentOverviewData(rentalId);
  const photos = useMemo(() => {
    if (!overview) return [];
    return phase === "before" ? overview.photos_before : overview.photos_after;
  }, [overview, phase]);

  const baseLabeledItems: MyPhotoItem[] = useMemo(() => {
    return photos
      .filter((p) =>
        p.replace(/\\/g, "/").includes(`/client/${phase}/${urlSegmentBase}/`),
      )
      .map((url) => {
        const slot = extractSlot(url);
        const label = slot ? slotLabel(slot.name) : fallbackSlotLabel;
        return { url, label };
      });
  }, [photos, phase, urlSegmentBase, slotLabel, fallbackSlotLabel]);

  const damageLabeledItems: MyPhotoItem[] = useMemo(() => {
    return photos
      .filter((p) =>
        p.replace(/\\/g, "/").includes(`/client/${phase}/${urlSegmentDamage}/`),
      )
      .map((url, idx) => {
        const slot = extractSlot(url);
        const i = slot ? slot.index : idx + 1;
        return { url, label: damageLabel(i) };
      });
  }, [photos, phase, urlSegmentDamage, damageLabel]);

  const panelItems: MyPhotoItem[] = useMemo(
    () => [...baseLabeledItems, ...damageLabeledItems],
    [baseLabeledItems, damageLabeledItems],
  );

  const baseViewerItems = useMemo(
    () =>
      baseLabeledItems.map((it) => ({
        url: getImageUrl(it.url) ?? "",
        label: it.label ?? "",
      })),
    [baseLabeledItems],
  );
  const damageViewerItems = useMemo(
    () =>
      damageLabeledItems.map((it) => ({
        url: getImageUrl(it.url) ?? "",
        label: it.label ?? "",
      })),
    [damageLabeledItems],
  );

  const baseSlotIdxByKey = useMemo(() => {
    const m = new Map<string, number>();
    baseLabeledItems.forEach((it, i) => {
      const slot = extractSlot(it.url);
      if (slot) m.set(slot.name, i);
    });
    return m;
  }, [baseLabeledItems]);

  const [baseViewerIndex, setBaseViewerIndex] = useState<number | null>(null);
  const [damageViewerIndex, setDamageViewerIndex] = useState<number | null>(null);

  const isBaseSlotDone = (i: number) => {
    if (baseSlotSet.has(baseSlots[i].key)) return true;
    if (baseLegacyExtra === 0) return false;
    let freeBefore = 0;
    for (let j = 0; j < i; j++) {
      if (!baseSlotSet.has(baseSlots[j].key)) freeBefore++;
    }
    return freeBefore < baseLegacyExtra;
  };
  const isDamageSlotDone = (i: number) => {
    if (damageSlotSet.has(`damage_${i + 1}`)) return true;
    if (damageLegacyExtra === 0) return false;
    let freeBefore = 0;
    for (let j = 0; j < i; j++) {
      if (!damageSlotSet.has(`damage_${j + 1}`)) freeBefore++;
    }
    return freeBefore < damageLegacyExtra;
  };

  const baseUpload = useSlotUpload({
    rentalId,
    phase,
    category: baseCategory,
    remaining: baseRemaining,
    photoTitle,
    onUploadDone,
  });
  const damageUpload = useSlotUpload({
    rentalId,
    phase,
    category: damageCategory,
    remaining: damageRemaining,
    photoTitle: damagePhotoTitle,
    onUploadDone,
  });

  const error = baseUpload.error ?? damageUpload.error;
  const activeStencil = baseUpload.activeStencil ?? damageUpload.activeStencil;

  const pendingSlotRef = useRef<
    | { kind: Kind; name: string; index: number; slotIndex: number }
    | null
  >(null);
  const [activeAngle, setActiveAngle] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState<Set<number>>(new Set());
  const [loadingDamageSlots, setLoadingDamageSlots] = useState<Set<number>>(
    new Set(),
  );
  // Слоты, чья последняя попытка загрузки упала (throw / timeout / false).
  // При тапе на такой слот — retry (fireBase сам чистит failed перед новой попыткой).
  const [failedSlots, setFailedSlots] = useState<Set<number>>(new Set());
  const [failedDamageSlots, setFailedDamageSlots] = useState<Set<number>>(
    new Set(),
  );
  const cameraBusyRef = useRef(false);

  // Защита от setState после unmount — pushFiles может идти минуту.
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const addLoading = useCallback((kind: Kind, i: number) => {
    if (!mountedRef.current) return;
    if (kind === "base") {
      setLoadingSlots((prev) => new Set(prev).add(i));
    } else {
      setLoadingDamageSlots((prev) => new Set(prev).add(i));
    }
  }, []);
  const removeLoading = useCallback((kind: Kind, i: number) => {
    if (!mountedRef.current) return;
    if (kind === "base") {
      setLoadingSlots((prev) => {
        const next = new Set(prev);
        next.delete(i);
        return next;
      });
    } else {
      setLoadingDamageSlots((prev) => {
        const next = new Set(prev);
        next.delete(i);
        return next;
      });
    }
  }, []);
  const setFailed = useCallback((kind: Kind, i: number, failed: boolean) => {
    if (!mountedRef.current) return;
    const setter = kind === "base" ? setFailedSlots : setFailedDamageSlots;
    setter((prev) => {
      const next = new Set(prev);
      if (failed) next.add(i);
      else next.delete(i);
      return next;
    });
  }, []);

  const captureLabel = useMemo(() => {
    if (!activeAngle) return photoTitle;
    return `${photoTitle}: ${activeAngle}`;
  }, [activeAngle, photoTitle]);

  // File picker `<input type="file">` не гарантированно шлёт onchange
  // при отмене (iOS, старые Android). Ловим отмену через нативный
  // `cancel` event на input + резервный ultimate таймаут 90с.
  const cancelWatchRef = useRef<{
    onCancel: () => void;
    timeout: ReturnType<typeof setTimeout>;
  } | null>(null);

  const clearFallbackWatch = useCallback(() => {
    const w = cancelWatchRef.current;
    if (!w) return;
    fallbackInputRef.current?.removeEventListener("cancel", w.onCancel);
    clearTimeout(w.timeout);
    cancelWatchRef.current = null;
  }, [fallbackInputRef]);

  const armFallbackCancelWatch = useCallback(() => {
    clearFallbackWatch();
    const input = fallbackInputRef.current;
    if (!input) return;
    const onCancel = () => {
      const pending = pendingSlotRef.current;
      if (pending) {
        removeLoading(pending.kind, pending.slotIndex);
        pendingSlotRef.current = null;
        cameraBusyRef.current = false;
        setActiveAngle(null);
      }
      clearFallbackWatch();
    };
    const timeout = setTimeout(() => {
      const pending = pendingSlotRef.current;
      if (pending) {
        removeLoading(pending.kind, pending.slotIndex);
        pendingSlotRef.current = null;
        cameraBusyRef.current = false;
        setActiveAngle(null);
      }
      clearFallbackWatch();
    }, 90000);
    input.addEventListener("cancel", onCancel);
    cancelWatchRef.current = { onCancel, timeout };
  }, [clearFallbackWatch, removeLoading, fallbackInputRef]);

  useEffect(() => clearFallbackWatch, [clearFallbackWatch]);

  // Дебаунсер `invalidateRentOverview`: при параллельной серии фото
  // (кузов = 6 слотов, салон = 4) вместо 6 запросов делаем 1.
  const overviewInvalidateTimerRef = useRef<ReturnType<
    typeof setTimeout
  > | null>(null);
  const scheduleOverviewInvalidation = useCallback(() => {
    if (overviewInvalidateTimerRef.current) {
      clearTimeout(overviewInvalidateTimerRef.current);
    }
    overviewInvalidateTimerRef.current = setTimeout(() => {
      overviewInvalidateTimerRef.current = null;
      invalidateRentOverview(rentalId);
    }, OVERVIEW_INVALIDATE_DEBOUNCE_MS);
  }, [rentalId]);
  useEffect(() => {
    return () => {
      if (overviewInvalidateTimerRef.current) {
        clearTimeout(overviewInvalidateTimerRef.current);
      }
    };
  }, []);

  // Уплоад в фоне: слот остаётся в `loadingSlots` до ответа бэка;
  // `failedSlots` перекрашивает при ошибке; `localBaseDone` / `localDamageDone`
  // — при успехе. Между захватом камерой (freeing cameraBusyRef) и
  // ответом бэка юзер уже может стартовать следующий захват — так у
  // клиента, наконец, получается параллельная загрузка, как у механика
  // (см. `widgets/mechanic/inspection/flow/photo-steps/interior-step/
  // model/use-interior-step.ts:234-265`).
  const backgroundPush = useCallback(
    (
      kind: Kind,
      slotIndex: number,
      slotKey: string,
      files: File[],
      slotPayload: { name: string; index: number },
    ) => {
      const uploader = kind === "base" ? baseUpload : damageUpload;
      uploader
        .pushFiles(files, slotPayload)
        .then((ok) => {
          if (!mountedRef.current) return;
          if (ok) {
            if (kind === "base") {
              setLocalBaseDone((prev) => new Set(prev).add(slotKey));
            } else {
              setLocalDamageDone((prev) => new Set(prev).add(slotKey));
            }
            setFailed(kind, slotIndex, false);
            scheduleOverviewInvalidation();
          } else {
            setFailed(kind, slotIndex, true);
          }
        })
        .catch((e) => {
          console.error(
            `client rent background push (${kind}) failed:`,
            e,
          );
          if (mountedRef.current) setFailed(kind, slotIndex, true);
        })
        .finally(() => {
          if (mountedRef.current) removeLoading(kind, slotIndex);
        });
    },
    [
      baseUpload,
      damageUpload,
      removeLoading,
      scheduleOverviewInvalidation,
      setFailed,
    ],
  );

  const fireBase = async (slotIndex: number) => {
    if (cameraBusyRef.current) return;
    if (isBaseSlotDone(slotIndex)) return;
    if (loadingSlots.has(slotIndex)) return;

    const slot = baseSlots[slotIndex];
    const slotPayload = { name: slot.key, index: slotIndex + 1 };

    setActiveAngle(slotLabel(slot.key));
    addLoading("base", slotIndex);
    setFailed("base", slotIndex, false);
    cameraBusyRef.current = true;
    pendingSlotRef.current = {
      kind: "base",
      name: slot.key,
      index: slotPayload.index,
      slotIndex,
    };

    let cap;
    try {
      cap = await baseUpload.captureOnly({ count: 1 });
    } catch (e) {
      console.error(`${baseCategory} fireBase capture failed:`, e);
      setFailed("base", slotIndex, true);
      removeLoading("base", slotIndex);
      cameraBusyRef.current = false;
      setActiveAngle(null);
      if (pendingSlotRef.current?.slotIndex === slotIndex) {
        pendingSlotRef.current = null;
      }
      return;
    }

    setActiveAngle(null);

    // Fallback: управление уходит в скрытый `<input type="file">`.
    // cameraBusyRef держим — cleanup сделает handleFallbackChange или
    // armFallbackCancelWatch (по cancel/таймауту).
    if (cap.kind === "fallback") {
      armFallbackCancelWatch();
      fallbackInputRef.current?.click();
      return;
    }

    if (cap.kind === "empty") {
      removeLoading("base", slotIndex);
      cameraBusyRef.current = false;
      if (pendingSlotRef.current?.slotIndex === slotIndex) {
        pendingSlotRef.current = null;
      }
      return;
    }

    // Захват завершён — камера свободна, юзер может сразу тапнуть на
    // следующий слот. PATCH `/photos` уходит в фон.
    cameraBusyRef.current = false;
    if (pendingSlotRef.current?.slotIndex === slotIndex) {
      pendingSlotRef.current = null;
    }

    backgroundPush("base", slotIndex, slot.key, cap.files, slotPayload);
  };

  const fireDamage = async () => {
    if (cameraBusyRef.current) return;
    if (damageDone >= damageLimit) return;
    const slotIndex = damageDone;
    if (loadingDamageSlots.has(slotIndex)) return;

    const damageNumber = damageDone + 1;
    const slotName = `damage_${damageNumber}`;
    const slotPayload = { name: slotName, index: damageNumber };

    setActiveAngle(damagePhotoTitle);
    addLoading("damage", slotIndex);
    setFailed("damage", slotIndex, false);
    cameraBusyRef.current = true;
    pendingSlotRef.current = {
      kind: "damage",
      name: slotName,
      index: damageNumber,
      slotIndex,
    };

    let cap;
    try {
      cap = await damageUpload.captureOnly({ count: 1 });
    } catch (e) {
      console.error(`${damageCategory} fireDamage capture failed:`, e);
      setFailed("damage", slotIndex, true);
      removeLoading("damage", slotIndex);
      cameraBusyRef.current = false;
      setActiveAngle(null);
      if (pendingSlotRef.current?.slotIndex === slotIndex) {
        pendingSlotRef.current = null;
      }
      return;
    }

    setActiveAngle(null);

    if (cap.kind === "fallback") {
      armFallbackCancelWatch();
      fallbackInputRef.current?.click();
      return;
    }

    if (cap.kind === "empty") {
      removeLoading("damage", slotIndex);
      cameraBusyRef.current = false;
      if (pendingSlotRef.current?.slotIndex === slotIndex) {
        pendingSlotRef.current = null;
      }
      return;
    }

    cameraBusyRef.current = false;
    if (pendingSlotRef.current?.slotIndex === slotIndex) {
      pendingSlotRef.current = null;
    }

    backgroundPush("damage", slotIndex, slotName, cap.files, slotPayload);
  };

  const handleFallbackChange = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    clearFallbackWatch();
    const pendingSlot = pendingSlotRef.current;
    pendingSlotRef.current = null;
    cameraBusyRef.current = false;

    if (!pendingSlot) return;
    if (!picked.length) {
      removeLoading(pendingSlot.kind, pendingSlot.slotIndex);
      return;
    }

    const slotPayload = { name: pendingSlot.name, index: pendingSlot.index };
    // Уплоад в фоне — юзер сразу может тапнуть на другой слот, пока
    // текущий грузится.
    backgroundPush(
      pendingSlot.kind,
      pendingSlot.slotIndex,
      pendingSlot.name,
      [picked[0]],
      slotPayload,
    );
  };

  return {
    // счётчики / стате
    baseEntry,
    damageEntry,
    baseDoneCount,
    baseRemaining,
    damageDone,
    damageRemaining,
    // slot state
    isBaseSlotDone,
    isDamageSlotDone,
    loadingSlots,
    loadingDamageSlots,
    failedSlots,
    failedDamageSlots,
    // фото/viewer
    panelItems,
    baseViewerItems,
    damageViewerItems,
    baseSlotIdxByKey,
    baseViewerIndex,
    setBaseViewerIndex,
    damageViewerIndex,
    setDamageViewerIndex,
    // действия
    fireBase,
    fireDamage,
    // fallback picker (сам ref живёт в компоненте)
    handleFallbackChange,
    // ui подсказки
    activeStencil,
    error,
    captureLabel,
  };
}
