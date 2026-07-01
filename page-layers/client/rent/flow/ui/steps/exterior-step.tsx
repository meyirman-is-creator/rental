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
import styles from "./exterior-step.module.scss";

interface Props extends StepProps {
  phase: PhotoPhase;
}

const SLOT_URL_RE = /\/slot_([a-z0-9_-]+?)_(\d+)\//;
function extractSlot(url: string): { name: string; index: number } | null {
  const m = url.replace(/\\/g, "/").match(SLOT_URL_RE);
  if (!m) return null;
  return { name: m[1], index: parseInt(m[2], 10) };
}

const BASE_SLOTS: Array<{ left: string; top: string; key: string }> = [
  { key: "front", left: "50%", top: "8%" },
  { key: "front-left", left: "12%", top: "30%" },
  { key: "rear-left", left: "12%", top: "70%" },
  { key: "rear", left: "50%", top: "92%" },
  { key: "rear-right", left: "88%", top: "70%" },
  { key: "front-right", left: "88%", top: "30%" },
];

const BASE_TOTAL = BASE_SLOTS.length;
const DAMAGE_LIMIT = 6;

export function ExteriorStep({
  state,
  rentalId,
  phase,
  onContinue,
  onUploadDone,
  progress,
}: Props) {
  const t = useTranslations("clientRentFlow");
  const tPhoto = useTranslations("clientRentFlow.photo");
  const tDamages = useTranslations("clientRentFlow.photo.damages");

  const exteriorKey = phase === "before" ? "before_exterior" : "after_exterior";
  const damageKey =
    phase === "before" ? "before_damage_exterior" : "after_damage_exterior";

  const checklist = state.checklist as unknown as Record<
    string,
    { have: number; need: number; ok: boolean; slots: string[] }
  >;
  const exteriorEntry = checklist[exteriorKey];
  const damageEntry = checklist[damageKey];

  const exteriorSlots = exteriorEntry?.slots ?? [];
  const damageSlots = damageEntry?.slots ?? [];

  const [localBaseDone, setLocalBaseDone] = useState<Set<string>>(new Set());
  const [localDamageDone, setLocalDamageDone] = useState<Set<string>>(new Set());

  const baseSlotSet = new Set<string>([...exteriorSlots, ...localBaseDone]);
  const damageSlotSet = new Set<string>([...damageSlots, ...localDamageDone]);

  const baseLegacyExtra = Math.max(
    0,
    Math.min(exteriorEntry?.have ?? 0, BASE_TOTAL) - baseSlotSet.size,
  );
  const damageLegacyExtra = Math.max(
    0,
    Math.min(damageEntry?.have ?? 0, DAMAGE_LIMIT) - damageSlotSet.size,
  );

  const baseDoneCount = Math.min(exteriorEntry?.have ?? 0, BASE_TOTAL);
  const baseRemaining = Math.max(0, BASE_TOTAL - baseDoneCount);
  const damageDone = Math.min(damageEntry?.have ?? 0, DAMAGE_LIMIT);
  const damageRemaining = Math.max(0, DAMAGE_LIMIT - damageDone);

  const title = t(`photo.${phase}.exterior.title`);

  const { data: overview } = useRentOverviewData(rentalId);
  const photos = useMemo(() => {
    if (!overview) return [];
    return phase === "before" ? overview.photos_before : overview.photos_after;
  }, [overview, phase]);

  const baseLabeledItems: MyPhotoItem[] = photos
    .filter((p) => p.replace(/\\/g, "/").includes(`/client/${phase}/car/`))
    .map((url) => {
      const slot = extractSlot(url);
      const label = slot
        ? tPhoto(`exterior.slots.${slot.name}` as const)
        : tPhoto("exterior.slots.front" as const);
      return { url, label };
    });

  const damageLabeledItems: MyPhotoItem[] = photos
    .filter((p) =>
      p.replace(/\\/g, "/").includes(`/client/${phase}/damage_exterior/`),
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
    if (baseSlotSet.has(BASE_SLOTS[i].key)) return true;
    if (baseLegacyExtra === 0) return false;
    let freeBefore = 0;
    for (let j = 0; j < i; j++) {
      if (!baseSlotSet.has(BASE_SLOTS[j].key)) freeBefore++;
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
    category: "exterior",
    remaining: baseRemaining,
    photoTitle: title,
    onUploadDone,
  });
  const damageUpload = useSlotUpload({
    rentalId,
    phase,
    category: "damage_exterior",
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
  // При тапе на такой слот — retry (сначала чистим failed, потом fireBase).
  const [failedSlots, setFailedSlots] = useState<Set<number>>(new Set());
  const [failedDamageSlots, setFailedDamageSlots] = useState<Set<number>>(
    new Set(),
  );
  const cameraBusyRef = useRef(false);

  // Защита от setState после unmount — важно потому что pushFiles
  // может идти минуту, и пользователь может уйти с шага раньше.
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

    const slot = BASE_SLOTS[slotIndex];
    const slotPayload = { name: slot.key, index: slotIndex + 1 };

    setActiveAngle(tPhoto(`exterior.slots.${slot.key}` as const));
    addLoading("base", slotIndex);
    // Пробуем заново — чистим красное состояние сразу, чтобы визуально
    // было видно что retry принят.
    setFailed("base", slotIndex, false);
    cameraBusyRef.current = true;
    pendingSlotRef.current = {
      kind: "base",
      name: slot.key,
      index: slotPayload.index,
      slotIndex,
    };

    // Верхний try/catch/finally гарантирует что при ЛЮБОМ исключении
    // (в captureOnly, между await'ами, в pushFiles's promise) лоадер
    // снимется, cameraBusyRef разлочится, slot пометится как failed.
    //
    // Исключение — fallback-путь: там мы передаём управление скрытому
    // file picker'у, и cleanup сделает handleFallbackChange (успех/отмена)
    // либо armFallbackCancelWatch (потеря onchange). Флаг
    // `handedOffToFallback` глушит финальный cleanup для этого случая.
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
        // Пользователь снял 0 фото — не failed, просто отмена.
        return;
      }

      const ok = await baseUpload.pushFiles(cap.files, slotPayload);
      if (ok) {
        setLocalBaseDone((prev) => new Set(prev).add(slot.key));
        setFailed("base", slotIndex, false);
        // Форс-рефетч /overview — свежий `photos_before/after` принесёт URL
        // только что загруженного фото, и слот перерисуется из .slotDone
        // (галочка) в .slotThumb (превью с бэка) без ручного refetch кнопки.
        invalidateRentOverview(rentalId);
      } else {
        setFailed("base", slotIndex, true);
      }
    } catch (e) {
      // Ловим всё что могло уйти мимо внутреннего try/catch:
      // NativeCamera недоступна и т.п. UX — красный слот, retry.
      console.error("exterior fireBase failed:", e);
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
      console.error("exterior fireDamage failed:", e);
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
  // при отмене (iOS, старые Android). Ловим отмену через:
  //   1) Нативное `cancel` event на input (современный Chrome/Firefox,
  //      см. HTMLInputElement.cancel_event) — точный сигнал отмены,
  //      без гонок с onchange и focus.
  //   2) Резервный ultimate таймаут 90с — если ни change ни cancel так
  //      и не пришли (совсем архаичные webview'ы).
  //
  // Раньше здесь был focus-based watcher с setTimeout(250мс) — он
  // ложно-положительно срабатывал на mobile Chrome: onchange стрелял
  // позже 250мс, к этому моменту watcher уже успевал сбросить
  // pendingSlotRef, и загрузка не шла. Убрано.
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
        // Отмена подтверждена браузером: снимаем лоадер, слот НЕ
        // помечаем failed (юзер передумал — не ошибка).
        removeLoading(pending.kind, pending.slotIndex);
        pendingSlotRef.current = null;
        cameraBusyRef.current = false;
        setActiveAngle(null);
      }
      clearFallbackWatch();
    };
    const timeout = setTimeout(() => {
      // Ultimate таймаут 90с — если и change, и cancel не пришли
      // (edge-case для старых WebView), всё равно подчищаем состояние.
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
    // onchange стрельнул — focus-watcher больше не нужен.
    clearFallbackWatch();
    const pendingSlot = pendingSlotRef.current;
    pendingSlotRef.current = null;
    cameraBusyRef.current = false;

    if (!pendingSlot) return;
    if (!picked.length) {
      // Отмена: не failed, просто снимаем лоадер.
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
      console.error("exterior fallback pushFiles failed:", err);
      setFailed(pendingSlot.kind, pendingSlot.slotIndex, true);
    } finally {
      removeLoading(pendingSlot.kind, pendingSlot.slotIndex);
    }
  };

  const primaryLabel =
    baseRemaining > 0
      ? tPhoto("exterior.remaining", { count: baseRemaining })
      : t("photo.next");
  const primaryDisabled = baseRemaining > 0 || !exteriorEntry?.ok;

  // На after-фазе показываем realtime-состояние машины. Авто-команда
  // `close_locks` после `guide.read` уже отработала, но клиент мог
  // сам открыть двери в паузе перед фото кузова — поэтому LockStatusBar
  // даёт ручной slide-to-confirm, симметрично шагу exterior механика.
  const telemetry = useRentTelemetry(rentalId, { enabled: phase === "after" });
  const cmd = useSendRentCommand(rentalId);
  const closeLocksPending = cmd.pending === "close_locks";

  return (
    <div className={styles.wrap} data-scroll-container>
      <MyPhotosPanel items={panelItems} />

      <div className={styles.body}>
        {phase === "after" ? (
          <>
            <LockStatusBar
              data={telemetry.data}
              pending={closeLocksPending}
              onClose={() => void cmd.send("close_locks")}
            />
            <VehicleStateCard
              data={telemetry.data}
              pending={telemetry.pending}
              onRefresh={() => void telemetry.refresh()}
            />
          </>
        ) : null}

        <div className={styles.carCard}>
          <Image
            src="/pipeline/car_exterior.png"
            alt=""
            width={680}
            height={1000}
            priority
            className={styles.carImg}
          />
          {BASE_SLOTS.map((slot, i) => {
            const done = isBaseSlotDone(i);
            const isLoading = loadingSlots.has(i);
            const isFailed = !done && !isLoading && failedSlots.has(i);
            const photoIdx = baseSlotIdxByKey.get(slot.key);
            const photoUrl =
              photoIdx !== undefined ? baseViewerItems[photoIdx]?.url : null;

            // Приоритет: loading → failed → done+thumb → done → empty.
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
                // Retry для failed попадает сюда же — fireBase сам
                // чистит failedSlots перед новой попыткой.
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
                aria-label={`${i + 1}. ${tPhoto(`exterior.slots.${slot.key}` as const)}`}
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
        primaryLoading={closeLocksPending}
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
