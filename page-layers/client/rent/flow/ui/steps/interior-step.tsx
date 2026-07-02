"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { AlertCircle, Camera, Check, Loader2, Plus, RotateCw } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PhotoPhase } from "@/entities/client/rent/flow";
import {
  invalidateRentOverview,
  useRentOverviewData,
} from "@/entities/client/rent/overview";
import { useRentTelemetry } from "@/features/client/rent/drive/telemetry/hooks/use-rent-telemetry";
import { useSendRentCommand } from "@/features/client/rent/flow/command/hooks/use-send-rent-command";
import { useSlotUpload } from "@/features/client/rent/flow/photos/use-slot-upload";
import { VehicleStateCard } from "@/widgets/client/rent/drive/vehicle-state";
import { LockStatusBar } from "@/widgets/client/rent/flow/lock-status-bar";
import {
  MyPhotosPanel,
  PhotoViewer,
  StepFooter,
  type MyPhotoItem,
} from "@/widgets/client/rent/flow";
import { StencilOverlay } from "@/shared/ui/stencil-overlay";
import { RetryImage } from "@/shared/ui/retry-image";
import { getImageUrl } from "@/shared/utils/imageUtils";
import type { StepProps } from "../../model/step-registry";
import styles from "./interior-step.module.scss";

interface Props extends StepProps {
  phase: PhotoPhase;
}

const SLOT_URL_RE = /\/slot_([a-z0-9_-]+?)_(\d+)\//;
function extractSlot(url: string): { name: string; index: number } | null {
  const m = url.replace(/\\/g, "/").match(SLOT_URL_RE);
  if (!m) return null;
  return { name: m[1], index: parseInt(m[2], 10) };
}

const SEAT_SLOTS: Array<{ left: string; top: string; key: string }> = [
  { key: "seat-front-left", left: "30%", top: "40%" },
  { key: "seat-front-right", left: "70%", top: "40%" },
  { key: "seat-rear-left", left: "30%", top: "72%" },
  { key: "seat-rear-right", left: "70%", top: "72%" },
];

const BASE_TOTAL = SEAT_SLOTS.length;
const DAMAGE_LIMIT = 6;

export function InteriorStep({
  state,
  rentalId,
  phase,
  onContinue,
  onUploadDone,
  progress,
}: Props) {
  const t = useTranslations("clientRentFlow");
  const tPhoto = useTranslations("clientRentFlow.photo");
  const tDamages = useTranslations("clientRentFlow.photo.damagesInterior");

  const interiorKey = phase === "before" ? "before_interior" : "after_interior";
  const damageKey =
    phase === "before" ? "before_damage_interior" : "after_damage_interior";

  const checklist = state.checklist as unknown as Record<
    string,
    { have: number; need: number; ok: boolean; slots: string[] }
  >;
  const interiorEntry = checklist[interiorKey];
  const damageEntry = checklist[damageKey];

  const interiorSlots = interiorEntry?.slots ?? [];
  const damageSlots = damageEntry?.slots ?? [];

  const [localBaseDone, setLocalBaseDone] = useState<Set<string>>(new Set());
  const [localDamageDone, setLocalDamageDone] = useState<Set<string>>(new Set());

  const baseSlotSet = new Set<string>([...interiorSlots, ...localBaseDone]);
  const damageSlotSet = new Set<string>([...damageSlots, ...localDamageDone]);

  const baseLegacyExtra = Math.max(
    0,
    Math.min(interiorEntry?.have ?? 0, BASE_TOTAL) - baseSlotSet.size,
  );
  const damageLegacyExtra = Math.max(
    0,
    Math.min(damageEntry?.have ?? 0, DAMAGE_LIMIT) - damageSlotSet.size,
  );

  const baseDoneCount = Math.min(interiorEntry?.have ?? 0, BASE_TOTAL);
  const baseRemaining = Math.max(0, BASE_TOTAL - baseDoneCount);
  const damageDone = Math.min(damageEntry?.have ?? 0, DAMAGE_LIMIT);
  const damageRemaining = Math.max(0, DAMAGE_LIMIT - damageDone);

  const title = t(`photo.${phase}.interior.title`);

  const { data: overview } = useRentOverviewData(rentalId);
  const photos = useMemo(() => {
    if (!overview) return [];
    return phase === "before" ? overview.photos_before : overview.photos_after;
  }, [overview, phase]);

  const baseLabeledItems: MyPhotoItem[] = photos
    .filter((p) => p.replace(/\\/g, "/").includes(`/client/${phase}/interior/`))
    .map((url) => {
      const slot = extractSlot(url);
      const label = slot
        ? tPhoto(`interior.slots.${slot.name}` as const)
        : tPhoto("interior.slots.seat-front-left" as const);
      return { url, label };
    });

  const damageLabeledItems: MyPhotoItem[] = photos
    .filter((p) =>
      p.replace(/\\/g, "/").includes(`/client/${phase}/damage_interior/`),
    )
    .map((url, idx) => {
      const slot = extractSlot(url);
      const i = slot ? slot.index : idx + 1;
      return { url, label: `${tDamages("captureTitle")} ${i}` };
    });

  const panelItems: MyPhotoItem[] = [...baseLabeledItems, ...damageLabeledItems];

  const baseViewerItems = baseLabeledItems.map((it) => ({
    url: getImageUrl(it.url) ?? "",
    label: it.label,
  }));
  const damageViewerItems = damageLabeledItems.map((it) => ({
    url: getImageUrl(it.url) ?? "",
    label: it.label,
  }));

  const baseSlotIdxByKey = new Map<string, number>();
  baseLabeledItems.forEach((it, i) => {
    const slot = extractSlot(it.url);
    if (slot) baseSlotIdxByKey.set(slot.name, i);
  });

  const [baseViewerIndex, setBaseViewerIndex] = useState<number | null>(null);
  const [damageViewerIndex, setDamageViewerIndex] = useState<number | null>(
    null,
  );

  const isBaseSlotDone = (i: number) => {
    if (baseSlotSet.has(SEAT_SLOTS[i].key)) return true;
    if (baseLegacyExtra === 0) return false;
    let freeBefore = 0;
    for (let j = 0; j < i; j++) {
      if (!baseSlotSet.has(SEAT_SLOTS[j].key)) freeBefore++;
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
    category: "interior",
    remaining: baseRemaining,
    photoTitle: title,
    onUploadDone,
  });
  const damageUpload = useSlotUpload({
    rentalId,
    phase,
    category: "damage_interior",
    remaining: damageRemaining,
    photoTitle: tDamages("captureTitle"),
    onUploadDone,
  });

  const error = baseUpload.error ?? damageUpload.error;
  const activeStencil = baseUpload.activeStencil ?? damageUpload.activeStencil;

  const fallbackInputRef = useRef<HTMLInputElement>(null);
  const pendingSlotRef = useRef<
    | { kind: "base" | "damage"; name: string; index: number; slotIndex: number }
    | null
  >(null);
  const [activeAngle, setActiveAngle] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState<Set<number>>(new Set());
  const [loadingDamageSlots, setLoadingDamageSlots] = useState<Set<number>>(
    new Set(),
  );
  // Слоты, чья последняя попытка загрузки упала (throw / timeout / false).
  // При тапе на такой слот — retry (fireBase сам чистит failed перед новой
  // попыткой).
  const [failedSlots, setFailedSlots] = useState<Set<number>>(new Set());
  const [failedDamageSlots, setFailedDamageSlots] = useState<Set<number>>(
    new Set(),
  );
  const cameraBusyRef = useRef(false);

  // Защита от setState после unmount — pushFiles может идти минуту, юзер
  // может уйти с шага раньше.
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const addLoading = (kind: "base" | "damage", i: number) => {
    if (!mountedRef.current) return;
    if (kind === "base") {
      setLoadingSlots((prev) => new Set(prev).add(i));
    } else {
      setLoadingDamageSlots((prev) => new Set(prev).add(i));
    }
  };
  const removeLoading = (kind: "base" | "damage", i: number) => {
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

  const captureLabel = useMemo(() => {
    if (!activeAngle) return title;
    return `${title}: ${activeAngle}`;
  }, [activeAngle, title]);

  const fireBase = async (slotIndex: number) => {
    if (cameraBusyRef.current) return;
    if (isBaseSlotDone(slotIndex)) return;
    if (loadingSlots.has(slotIndex)) return;

    const slot = SEAT_SLOTS[slotIndex];
    const slotPayload = { name: slot.key, index: slotIndex + 1 };

    setActiveAngle(tPhoto(`interior.slots.${slot.key}` as const));
    addLoading("base", slotIndex);
    setFailed("base", slotIndex, false);
    cameraBusyRef.current = true;
    pendingSlotRef.current = {
      kind: "base",
      name: slot.key,
      index: slotPayload.index,
      slotIndex,
    };

    // Верхний try/catch/finally: при ЛЮБОМ throw лоадер снимется, камера
    // разлочится, слот пометится failed. handedOffToFallback гасит finally
    // на fallback-пути (cleanup сделает handleFallbackChange или cancel-watcher).
    let handedOffToFallback = false;
    try {
      const cap = await baseUpload.captureOnly({ count: 1 });
      setActiveAngle(null);

      if (cap.kind === "fallback") {
        handedOffToFallback = true;
        armFallbackCancelWatch();
        fallbackInputRef.current?.click();
        return;
      }
      if (cap.kind === "empty") {
        return;
      }

      const ok = await baseUpload.pushFiles(cap.files, slotPayload);
      if (ok) {
        setLocalBaseDone((prev) => new Set(prev).add(slot.key));
        setFailed("base", slotIndex, false);
        // Форс-рефетч /overview: свежие `photos_before/after` принесут URL
        // только что загруженного фото — слот перерисуется в .slotThumb
        // с превью.
        invalidateRentOverview(rentalId);
      } else {
        setFailed("base", slotIndex, true);
      }
    } catch (e) {
      console.error("interior fireBase failed:", e);
      setFailed("base", slotIndex, true);
    } finally {
      if (!handedOffToFallback) {
        removeLoading("base", slotIndex);
        cameraBusyRef.current = false;
        setActiveAngle(null);
        if (pendingSlotRef.current?.slotIndex === slotIndex) {
          pendingSlotRef.current = null;
        }
      }
    }
  };

  const fireDamage = async () => {
    if (cameraBusyRef.current) return;
    if (damageDone >= DAMAGE_LIMIT) return;
    const slotIndex = damageDone;
    if (loadingDamageSlots.has(slotIndex)) return;

    const damageNumber = damageDone + 1;
    const slotName = `damage_${damageNumber}`;
    const slotPayload = { name: slotName, index: damageNumber };

    setActiveAngle(tDamages("captureTitle"));
    addLoading("damage", slotIndex);
    setFailed("damage", slotIndex, false);
    cameraBusyRef.current = true;
    pendingSlotRef.current = {
      kind: "damage",
      name: slotName,
      index: damageNumber,
      slotIndex,
    };

    let handedOffToFallback = false;
    try {
      const cap = await damageUpload.captureOnly({ count: 1 });
      setActiveAngle(null);

      if (cap.kind === "fallback") {
        handedOffToFallback = true;
        armFallbackCancelWatch();
        fallbackInputRef.current?.click();
        return;
      }
      if (cap.kind === "empty") {
        return;
      }

      const ok = await damageUpload.pushFiles(cap.files, slotPayload);
      if (ok) {
        setLocalDamageDone((prev) => new Set(prev).add(slotName));
        setFailed("damage", slotIndex, false);
        invalidateRentOverview(rentalId);
      } else {
        setFailed("damage", slotIndex, true);
      }
    } catch (e) {
      console.error("interior fireDamage failed:", e);
      setFailed("damage", slotIndex, true);
    } finally {
      if (!handedOffToFallback) {
        removeLoading("damage", slotIndex);
        cameraBusyRef.current = false;
        setActiveAngle(null);
        if (pendingSlotRef.current?.slotIndex === slotIndex) {
          pendingSlotRef.current = null;
        }
      }
    }
  };

  // File picker `<input type="file">` не гарантированно шлёт onchange
  // при отмене (iOS, старые Android). Ловим отмену через нативный
  // `cancel` event на input + резервный ultimate таймаут 90с.
  const cancelWatchRef = useRef<{
    onCancel: () => void;
    timeout: ReturnType<typeof setTimeout>;
  } | null>(null);

  const clearFallbackWatch = () => {
    const w = cancelWatchRef.current;
    if (!w) return;
    fallbackInputRef.current?.removeEventListener("cancel", w.onCancel);
    clearTimeout(w.timeout);
    cancelWatchRef.current = null;
  };

  const armFallbackCancelWatch = () => {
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
  };

  useEffect(() => clearFallbackWatch, []);

  const handleFallbackChange = async (e: ChangeEvent<HTMLInputElement>) => {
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
    const targetUpload = pendingSlot.kind === "base" ? baseUpload : damageUpload;

    try {
      const ok = await targetUpload.pushFiles([picked[0]], slotPayload);
      if (ok) {
        if (pendingSlot.kind === "base") {
          setLocalBaseDone((prev) => new Set(prev).add(pendingSlot.name));
        } else {
          setLocalDamageDone((prev) => new Set(prev).add(pendingSlot.name));
        }
        setFailed(pendingSlot.kind, pendingSlot.slotIndex, false);
        invalidateRentOverview(rentalId);
      } else {
        setFailed(pendingSlot.kind, pendingSlot.slotIndex, true);
      }
    } catch (err) {
      console.error("interior fallback pushFiles failed:", err);
      setFailed(pendingSlot.kind, pendingSlot.slotIndex, true);
    } finally {
      removeLoading(pendingSlot.kind, pendingSlot.slotIndex);
    }
  };

  const primaryLabel =
    baseRemaining > 0
      ? tPhoto("exterior.remaining", { count: baseRemaining })
      : t("photo.next");
  const primaryDisabled = baseRemaining > 0 || !interiorEntry?.ok;

  // Телеметрия нужна на обеих фазах: на before — чтобы LockStatusBar
  // (mode="open") видел реальный статус замков перед посадкой в машину
  // для съёмки салона; на after — карточка состояния машины показывает
  // «всё ли закрыто/заперто» во время финальных фото + слайдер для
  // ручного close_locks.
  const telemetry = useRentTelemetry(rentalId);
  const cmd = useSendRentCommand(rentalId);
  const openLocksPending = cmd.pending === "open_locks";
  const closeLocksPending = cmd.pending === "close_locks";

  return (
    <div className={styles.wrap} data-scroll-container>
      <MyPhotosPanel items={panelItems} />

      <div className={styles.body}>
        {/* Slide-to-confirm для замков: на before-фазе — «Открыть»
            (перед посадкой в машину для фото сидений), на after-фазе —
            «Закрыть» (симметрично шагу exterior after). Тот же виджет
            с mode-переключателем — визуал и жест идентичны шагу
            механика. */}
        <LockStatusBar
          data={telemetry.data}
          pending={phase === "before" ? openLocksPending : closeLocksPending}
          onClose={() =>
            void cmd.send(phase === "before" ? "open_locks" : "close_locks")
          }
          mode={phase === "before" ? "open" : "close"}
        />

        {phase === "after" ? (
          <VehicleStateCard
            data={telemetry.data}
            pending={telemetry.pending}
            onRefresh={() => void telemetry.refresh()}
          />
        ) : null}

        <div className={styles.carCard}>
          <Image
            src="/pipeline/car_interior.png"
            alt=""
            width={680}
            height={1000}
            priority
            className={styles.carImg}
          />
          {SEAT_SLOTS.map((slot, i) => {
            const done = isBaseSlotDone(i);
            const isLoading = loadingSlots.has(i);
            const isFailed = !done && !isLoading && failedSlots.has(i);
            const photoIdx = baseSlotIdxByKey.get(slot.key);
            const photoUrl =
              photoIdx !== undefined ? baseViewerItems[photoIdx]?.url : null;

            const stateCls = isLoading
              ? styles.slotLoading
              : isFailed
                ? styles.slotError
                : done && photoUrl
                  ? styles.slotThumb
                  : done
                    ? styles.slotDone
                    : styles.slotEmpty;
            const onClick = () => {
              if (done && photoIdx !== undefined && photoUrl) {
                setBaseViewerIndex(photoIdx);
              } else {
                // Retry для failed — fireBase сам чистит failedSlots.
                void fireBase(i);
              }
            };
            return (
              <button
                key={slot.key}
                type="button"
                className={`${styles.slot} ${stateCls}`}
                style={{ left: slot.left, top: slot.top }}
                onClick={onClick}
                disabled={isLoading || (done && !photoUrl)}
                aria-label={`${i + 1}. ${tPhoto(`interior.slots.${slot.key}` as const)}`}
                aria-busy={isLoading || undefined}
              >
                {isLoading ? (
                  <Loader2
                    size={20}
                    strokeWidth={2.5}
                    aria-hidden
                    className={styles.spin}
                  />
                ) : isFailed ? (
                  <>
                    <RotateCw size={18} strokeWidth={2.5} aria-hidden />
                    <span className={styles.slotNum} aria-hidden>
                      !
                    </span>
                  </>
                ) : done && photoUrl ? (
                  <>
                    <Check
                      size={20}
                      strokeWidth={2.5}
                      aria-hidden
                      className={styles.slotThumbCheck}
                    />
                    <RetryImage
                      src={photoUrl}
                      className={styles.slotThumbImg}
                      // Без стартового холда — превью появляется сразу
                      // как только overview рефетч принёс URL. Если WebP
                      // ещё не готов, RetryImage сам ретраит с backoff.
                      initialDelayMs={0}
                      onFinalError={(e) => {
                        e.currentTarget.parentElement?.classList.add(
                          styles.slotThumbBroken,
                        );
                      }}
                    />
                  </>
                ) : done ? (
                  <Check size={20} strokeWidth={2.5} aria-hidden />
                ) : (
                  <>
                    <Camera size={20} strokeWidth={2} aria-hidden />
                    <span className={styles.slotNum} aria-hidden>
                      {i + 1}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        <section className={styles.damages}>
          <div className={styles.damagesHead}>
            <div className={styles.damagesText}>
              <h3 className={styles.damagesTitle}>{tDamages("title")}</h3>
              <p className={styles.damagesHint}>{tDamages("hint")}</p>
            </div>
            <span className={styles.damagesCounter}>
              {damageDone} / {DAMAGE_LIMIT}
            </span>
          </div>

          <div className={styles.damagesRow}>
            {Array.from({ length: DAMAGE_LIMIT }).map((_, i) => {
              const done = isDamageSlotDone(i);
              if (done) {
                const item = damageViewerItems[i];
                const photoUrl = item?.url;
                if (!photoUrl) {
                  return <div key={i} className={styles.damageDone} aria-hidden />;
                }
                return (
                  <button
                    key={i}
                    type="button"
                    className={styles.damageThumb}
                    onClick={() => setDamageViewerIndex(i)}
                    aria-label={`${tDamages("captureTitle")} ${i + 1}`}
                  >
                    <RetryImage
                      src={photoUrl}
                      className={styles.damageThumbImg}
                      loading="lazy"
                      initialDelayMs={0}
                      onFinalError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </button>
                );
              }
              if (i === damageDone) {
                const isLoading = loadingDamageSlots.has(i);
                const isFailed = !isLoading && failedDamageSlots.has(i);
                const stateClass = isLoading
                  ? styles.damageAddLoading
                  : isFailed
                    ? styles.damageAddError
                    : "";
                return (
                  <button
                    key={i}
                    type="button"
                    className={`${styles.damageAdd} ${stateClass}`}
                    onClick={() => void fireDamage()}
                    disabled={isLoading}
                    aria-label={tDamages("addAria")}
                    aria-busy={isLoading || undefined}
                  >
                    {isLoading ? (
                      <Loader2
                        size={22}
                        strokeWidth={2}
                        aria-hidden
                        className={styles.spin}
                      />
                    ) : isFailed ? (
                      <AlertCircle size={22} strokeWidth={2} aria-hidden />
                    ) : (
                      <Plus size={22} strokeWidth={2} aria-hidden />
                    )}
                  </button>
                );
              }
              return <div key={i} className={styles.damageSlot} aria-hidden />;
            })}
          </div>
        </section>
      </div>

      <StepFooter
        primaryLabel={primaryLabel}
        onPrimary={onContinue}
        primaryDisabled={primaryDisabled}
        progress={progress ?? undefined}
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />

      <input
        ref={fallbackInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className={styles.hiddenInput}
        onChange={handleFallbackChange}
      />

      <StencilOverlay
        stencil={activeStencil}
        visible={!!activeStencil}
        instruction={captureLabel}
      />

      {baseViewerIndex !== null ? (
        <PhotoViewer
          items={baseViewerItems}
          index={baseViewerIndex}
          onClose={() => setBaseViewerIndex(null)}
          onIndexChange={setBaseViewerIndex}
        />
      ) : null}
      {damageViewerIndex !== null ? (
        <PhotoViewer
          items={damageViewerItems}
          index={damageViewerIndex}
          onClose={() => setDamageViewerIndex(null)}
          onIndexChange={setDamageViewerIndex}
        />
      ) : null}
    </div>
  );
}
