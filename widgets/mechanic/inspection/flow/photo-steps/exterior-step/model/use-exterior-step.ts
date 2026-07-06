"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type RefObject,
} from "react";
import type {
  InspectionState,
  PhotoPhase,
} from "@/entities/mechanic/inspection/flow";
import { invalidateInspectionOverview } from "@/entities/mechanic/inspection/overview";
import { useUploadStep } from "@/features/mechanic/inspection/flow/upload-photo";
import { useTelemetryWarning } from "@/features/mechanic/inspection/flow/complete/hooks/use-telemetry-warning";
import { useSendCommand } from "@/features/mechanic/inspection/flow/command/hooks/use-send-command";
import { useTrackMechanicCommand } from "@/widgets/mechanic/inspection/shared/command-overlay";
import { BASE_SLOTS, BASE_TOTAL, DAMAGE_LIMIT } from "../lib/slots";

interface PendingSlot {
  kind: "base" | "damage";
  name: string;
  index: number;
  slotIndex: number;
}

// Дебаунс инвалидации /overview — при быстрой серии успехов (например,
// 6 параллельных upload'ов кузова) вместо 6 рефетчей делаем один.
const OVERVIEW_INVALIDATE_DEBOUNCE_MS = 400;

// Вся non-render логика exterior-step: два uploadStep'а (база + damage),
// локальные Set-ы для мгновенного UI-фидбэка, per-slot loading/failed
// стейты, сериализация КАМЕРЫ через ref (upload'ы параллельные),
// fallback-input watcher.
export function useExteriorStep(args: {
  state: InspectionState;
  phase: PhotoPhase;
  photoTitle: string;
  damagePhotoTitle: string;
  onUploadDone: () => void;
  fallbackInputRef: RefObject<HTMLInputElement | null>;
}) {
  const exteriorKey =
    args.phase === "before" ? "before_exterior" : "after_exterior";
  const damageKey =
    args.phase === "before" ? "before_damage_exterior" : "after_damage_exterior";

  const exteriorEntry = args.state.checklist[exteriorKey];
  const damageEntry = args.state.checklist[damageKey];

  const [localBaseDone, setLocalBaseDone] = useState<Set<string>>(new Set());
  const [localDamageDone, setLocalDamageDone] = useState<Set<string>>(
    new Set(),
  );

  const baseSlots = new Set<string>([
    ...exteriorEntry.slots,
    ...localBaseDone,
  ]);
  const damageSlots = new Set<string>([
    ...damageEntry.slots,
    ...localDamageDone,
  ]);

  // Legacy: старые осмотры дают have>0 при пустых slots — добиваем
  // «первые N свободных слотов в порядке BASE_SLOTS».
  const baseLegacyExtra = Math.max(
    0,
    Math.min(exteriorEntry.have, BASE_TOTAL) - baseSlots.size,
  );
  const damageLegacyExtra = Math.max(
    0,
    Math.min(damageEntry.have, DAMAGE_LIMIT) - damageSlots.size,
  );

  const baseDoneCount = Math.min(exteriorEntry.have, BASE_TOTAL);
  const baseRemaining = Math.max(0, BASE_TOTAL - baseDoneCount);
  const damageDone = Math.min(damageEntry.have, DAMAGE_LIMIT);
  const damageRemaining = Math.max(0, DAMAGE_LIMIT - damageDone);

  const isBaseSlotDone = (i: number) => {
    if (baseSlots.has(BASE_SLOTS[i].key)) return true;
    if (baseLegacyExtra === 0) return false;
    let freeBefore = 0;
    for (let j = 0; j < i; j++) {
      if (!baseSlots.has(BASE_SLOTS[j].key)) freeBefore++;
    }
    return freeBefore < baseLegacyExtra;
  };
  const isDamageSlotDone = (i: number) => {
    if (damageSlots.has(`damage_${i + 1}`)) return true;
    if (damageLegacyExtra === 0) return false;
    let freeBefore = 0;
    for (let j = 0; j < i; j++) {
      if (!damageSlots.has(`damage_${j + 1}`)) freeBefore++;
    }
    return freeBefore < damageLegacyExtra;
  };

  const baseUpload = useUploadStep({
    rentalId: args.state.rental_id,
    phase: args.phase,
    category: "exterior",
    remaining: baseRemaining,
    photoTitle: args.photoTitle,
    onUploadDone: args.onUploadDone,
  });

  const damageUpload = useUploadStep({
    rentalId: args.state.rental_id,
    phase: args.phase,
    category: "damage_exterior",
    remaining: damageRemaining,
    photoTitle: args.damagePhotoTitle,
    onUploadDone: args.onUploadDone,
  });

  // Polling телеметрии только на after-фазе (до старта машина в SERVICE,
  // статус замков не UX-релевантен).
  const telemetry = useTelemetryWarning(args.state.rental_id, {
    enabled: args.phase === "after",
  });
  const cmd = useSendCommand(args.state.rental_id);
  useTrackMechanicCommand(cmd.pending, cmd.error);
  const closeLocksPending = cmd.pending === "close_locks";

  const [activeAngle, setActiveAngle] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState<Set<number>>(new Set());
  const [loadingDamageSlots, setLoadingDamageSlots] = useState<Set<number>>(
    new Set(),
  );
  const [failedSlots, setFailedSlots] = useState<Set<number>>(new Set());
  const [failedDamageSlots, setFailedDamageSlots] = useState<Set<number>>(
    new Set(),
  );

  // Сериализуем ТОЛЬКО фазу захвата камеры/файла (нативный камера-модуль
  // один). Как только файл получен — ref сразу отпускается, а pushFiles
  // уходит в фон, позволяя запустить следующий захват параллельно.
  const cameraBusyRef = useRef(false);
  const pendingSlotRef = useRef<PendingSlot | null>(null);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const addLoading = (kind: "base" | "damage", i: number) => {
    if (!mountedRef.current) return;
    if (kind === "base") setLoadingSlots((prev) => new Set(prev).add(i));
    else setLoadingDamageSlots((prev) => new Set(prev).add(i));
  };
  const removeLoading = (kind: "base" | "damage", i: number) => {
    if (!mountedRef.current) return;
    const setter =
      kind === "base" ? setLoadingSlots : setLoadingDamageSlots;
    setter((prev) => {
      const next = new Set(prev);
      next.delete(i);
      return next;
    });
  };
  const setFailed = (kind: "base" | "damage", i: number, failed: boolean) => {
    if (!mountedRef.current) return;
    const setter = kind === "base" ? setFailedSlots : setFailedDamageSlots;
    setter((prev) => {
      const next = new Set(prev);
      if (failed) next.add(i);
      else next.delete(i);
      return next;
    });
  };

  // Debounced overview refetch. Собираем множественные успехи (например,
  // 6 upload'ов подряд) в один рефетч через 400мс тишины.
  const overviewInvalidateTimerRef = useRef<ReturnType<
    typeof setTimeout
  > | null>(null);
  const scheduleOverviewInvalidation = () => {
    if (overviewInvalidateTimerRef.current) {
      clearTimeout(overviewInvalidateTimerRef.current);
    }
    overviewInvalidateTimerRef.current = setTimeout(() => {
      overviewInvalidateTimerRef.current = null;
      invalidateInspectionOverview(args.state.rental_id);
    }, OVERVIEW_INVALIDATE_DEBOUNCE_MS);
  };
  useEffect(() => {
    return () => {
      if (overviewInvalidateTimerRef.current) {
        clearTimeout(overviewInvalidateTimerRef.current);
      }
    };
  }, []);

  // File picker <input type="file"> не гарантированно шлёт onchange при
  // отмене. Ловим отмену: 1) cancel event на input; 2) резервный 90с
  // таймаут.
  const cancelWatchRef = useRef<{
    onCancel: () => void;
    timeout: ReturnType<typeof setTimeout>;
  } | null>(null);

  const clearFallbackWatch = () => {
    const w = cancelWatchRef.current;
    if (!w) return;
    args.fallbackInputRef.current?.removeEventListener("cancel", w.onCancel);
    clearTimeout(w.timeout);
    cancelWatchRef.current = null;
  };

  const armFallbackCancelWatch = () => {
    clearFallbackWatch();
    const input = args.fallbackInputRef.current;
    if (!input) return;
    const finalizePending = () => {
      const pending = pendingSlotRef.current;
      if (pending) {
        removeLoading(pending.kind, pending.slotIndex);
        pendingSlotRef.current = null;
        cameraBusyRef.current = false;
        setActiveAngle(null);
      }
      clearFallbackWatch();
    };
    const onCancel = finalizePending;
    const timeout = setTimeout(finalizePending, 90000);
    input.addEventListener("cancel", onCancel);
    cancelWatchRef.current = { onCancel, timeout };
  };

  useEffect(() => clearFallbackWatch, []);

  // Внутренний helper: аплоад в фоне. Слот остаётся в loadingSlots до
  // ответа бэка; failedSlots перекрашивает при ошибке; localBaseDone /
  // localDamageDone — при успехе.
  const backgroundPush = (
    kind: "base" | "damage",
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
        console.error(`mechanic exterior background push (${kind}) failed:`, e);
        if (mountedRef.current) setFailed(kind, slotIndex, true);
      })
      .finally(() => {
        if (mountedRef.current) removeLoading(kind, slotIndex);
      });
  };

  const fireBase = async (slotIndex: number) => {
    if (cameraBusyRef.current) return;
    if (isBaseSlotDone(slotIndex)) return;
    if (loadingSlots.has(slotIndex)) return;

    const slot = BASE_SLOTS[slotIndex];
    const slotPayload = { name: slot.key, index: slotIndex + 1 };

    setActiveAngle(slot.key);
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
      console.error("mechanic exterior fireBase capture failed:", e);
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

    // Fallback: управление уходит в скрытый <input type="file">.
    // cameraBusyRef держим — cleanup сделает handleFallbackChange или
    // armFallbackCancelWatch.
    if (cap.kind === "fallback") {
      armFallbackCancelWatch();
      args.fallbackInputRef.current?.click();
      return;
    }

    // Пустой захват (юзер снял 0 фото) — снимаем лоадер, разлочка.
    if (cap.kind === "empty") {
      removeLoading("base", slotIndex);
      cameraBusyRef.current = false;
      if (pendingSlotRef.current?.slotIndex === slotIndex) {
        pendingSlotRef.current = null;
      }
      return;
    }

    // Захват завершён, файл получен → камера свободна для следующего
    // тапа. Upload уходит в фон.
    cameraBusyRef.current = false;
    if (pendingSlotRef.current?.slotIndex === slotIndex) {
      pendingSlotRef.current = null;
    }

    backgroundPush("base", slotIndex, slot.key, cap.files, slotPayload);
  };

  const fireDamage = async () => {
    if (cameraBusyRef.current) return;
    if (damageDone >= DAMAGE_LIMIT) return;
    const slotIndex = damageDone;
    if (loadingDamageSlots.has(slotIndex)) return;

    const damageNumber = damageDone + 1;
    const slotName = `damage_${damageNumber}`;
    const slotPayload = { name: slotName, index: damageNumber };

    setActiveAngle("damage");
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
      console.error("mechanic exterior fireDamage capture failed:", e);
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
      args.fallbackInputRef.current?.click();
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
    // Аплоад в фоне — юзер сразу может тапнуть на другой слот.
    backgroundPush(
      pendingSlot.kind,
      pendingSlot.slotIndex,
      pendingSlot.name,
      [picked[0]],
      slotPayload,
    );
  };

  return {
    exteriorEntry,
    damageEntry,
    baseRemaining,
    damageDone,
    isBaseSlotDone,
    isDamageSlotDone,
    loadingSlots,
    loadingDamageSlots,
    failedSlots,
    failedDamageSlots,
    activeAngle,
    baseUpload,
    damageUpload,
    telemetry,
    cmd,
    closeLocksPending,
    fireBase,
    fireDamage,
    handleFallbackChange,
    error: baseUpload.error ?? damageUpload.error,
    activeStencil: baseUpload.activeStencil ?? damageUpload.activeStencil,
  };
}
