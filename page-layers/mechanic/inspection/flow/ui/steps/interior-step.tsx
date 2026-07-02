"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { AlertCircle, Camera, Check, Loader2, Plus, RotateCw } from "lucide-react";
import { useTranslations } from "next-intl";
import type {
  InspectionState,
  PhotoPhase,
} from "@/entities/mechanic/inspection/flow";
import { invalidateInspectionOverview } from "@/entities/mechanic/inspection/overview";
import { useUploadStep } from "@/features/mechanic/inspection/flow/photos/hooks/use-upload-step";
import { useTelemetryWarning } from "@/features/mechanic/inspection/flow/complete/hooks/use-telemetry-warning";
import { useSendCommand } from "@/features/mechanic/inspection/flow/command/hooks/use-send-command";
import {
  StepFooter,
  type StepFooterProgress,
} from "@/widgets/mechanic/inspection/flow/step-footer/ui/step-footer";
import { StencilOverlay } from "@/shared/ui/stencil-overlay";
import {
  MyPhotosPanel,
  PhotoViewer,
  type MyPhotoItem,
} from "@/widgets/mechanic/inspection/flow/my-photos";
import { VehicleStateCard } from "@/widgets/mechanic/inspection/flow/vehicle-state";
import { LockStatusBar } from "@/widgets/mechanic/inspection/flow/lock-status-bar";
import { RetryImage } from "@/shared/ui/retry-image";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./interior-step.module.scss";

// Slot из URL: `/slot_<name>_<index>/`. Тот же формат, что и в exterior —
// бэк сохраняет файл в подпапке `slot_<name>_<index>/`, парсер регексом
// достаёт `<name>`.
const SLOT_URL_RE = /\/slot_([a-z0-9_-]+?)_(\d+)\//;
function extractSlot(url: string): { name: string; index: number } | null {
  const m = url.replace(/\\/g, "/").match(SLOT_URL_RE);
  if (!m) return null;
  return { name: m[1], index: parseInt(m[2], 10) };
}

interface Props {
  state: InspectionState;
  phase: PhotoPhase;
  title: string;
  description: string;
  onContinue: () => void;
  onUploadDone: () => void;
  progress: StepFooterProgress | null;
  /** Все URL фото механика этой фазы. Шаг сам фильтрует interior. */
  photos: string[];
}

// 4 сиденья как 4 фиксированных слота. Порядок — обход по часовой
// от передне-левого; нумерация (1..4) видна механику на кнопках.
// Координаты в % от карточки — кнопка центрируется через
// translate(-50%, -50%), вёрстка стабильна на любом экране.
const SEAT_SLOTS: Array<{ left: string; top: string; key: string }> = [
  { key: "seat-front-left", left: "30%", top: "40%" },  // 1
  { key: "seat-front-right", left: "70%", top: "40%" }, // 2
  { key: "seat-rear-left", left: "30%", top: "72%" },   // 3
  { key: "seat-rear-right", left: "70%", top: "72%" },  // 4
];

const BASE_TOTAL = SEAT_SLOTS.length;
const DAMAGE_LIMIT = 6;

// Шаг «Фото салона». 4 сиденья → category=interior; кнопка «+» в блоке
// «Заметили повреждение?» → category=damage_interior. Бэк различает их
// по пути (`/mechanic/{phase}/interior/` vs
// `/mechanic/{phase}/damage_interior/`) и отдаёт счётчики/slots в
// `state.checklist`.
//
// Параллельные PATCH'и, локальный мгновенный фидбек, fallback через
// hidden file-input — всё тождественно exterior-step: общий UX-паттерн
// «4–6 кнопок-камер на картинке + опциональные повреждения».
export function InteriorStep({
  state,
  phase,
  title,
  description,
  onContinue,
  onUploadDone,
  progress,
  photos,
}: Props) {
  const tFlow = useTranslations("mechanicInspectionFlow");
  const tPhoto = useTranslations("mechanicInspectionFlow.photo");
  const tDamages = useTranslations(
    "mechanicInspectionFlow.photo.damagesInterior",
  );

  const interiorKey = phase === "before" ? "before_interior" : "after_interior";
  const damageKey =
    phase === "before" ? "before_damage_interior" : "after_damage_interior";

  const interiorEntry = state.checklist[interiorKey];
  const damageEntry = state.checklist[damageKey];

  // Локальный трекинг кликов: пока бэк не вернул slots-массив после
  // PATCH+refetch, помним имена сидений, на которые механик нажал.
  // На refetch объединяем с бэковыми `slots`.
  const [localBaseDone, setLocalBaseDone] = useState<Set<string>>(new Set());
  const [localDamageDone, setLocalDamageDone] = useState<Set<string>>(
    new Set(),
  );

  const baseSlots = new Set<string>([
    ...interiorEntry.slots,
    ...localBaseDone,
  ]);
  const damageSlots = new Set<string>([
    ...damageEntry.slots,
    ...localDamageDone,
  ]);

  // Старые осмотры (URL без slot-папки) дают have>0 при пустых slots.
  // Чтобы UI не врал, добиваем «первые N свободных слотов в порядке
  // SEAT_SLOTS». Применяется только к легаси-«анонимным» фото —
  // именованные slots всегда в приоритете.
  const baseLegacyExtra = Math.max(
    0,
    Math.min(interiorEntry.have, BASE_TOTAL) - baseSlots.size,
  );
  const damageLegacyExtra = Math.max(
    0,
    Math.min(damageEntry.have, DAMAGE_LIMIT) - damageSlots.size,
  );

  const baseDoneCount = Math.min(interiorEntry.have, BASE_TOTAL);
  const baseRemaining = Math.max(0, BASE_TOTAL - baseDoneCount);
  const damageDone = Math.min(damageEntry.have, DAMAGE_LIMIT);
  const damageRemaining = Math.max(0, DAMAGE_LIMIT - damageDone);

  // Базовые URL-ы салона + damage этой фазы. Каждому подписываем
  // человекочитаемую подпись по slot'у из URL'а.
  const baseLabeledItems: MyPhotoItem[] = useMemo(
    () =>
      photos
        .filter((p) =>
          p.replace(/\\/g, "/").includes(`/mechanic/${phase}/interior/`),
        )
        .map((url) => {
          const slot = extractSlot(url);
          const label = slot
            ? tPhoto(`interior.slots.${slot.name}` as const, {})
            : tPhoto("interior.slots.seat-front-left" as const, {});
          return { url, label };
        }),
    [photos, phase, tPhoto],
  );

  const damageLabeledItems: MyPhotoItem[] = useMemo(
    () =>
      photos
        .filter((p) =>
          p
            .replace(/\\/g, "/")
            .includes(`/mechanic/${phase}/damage_interior/`),
        )
        .map((url, fallbackIdx) => {
          const slot = extractSlot(url);
          const index = slot ? slot.index : fallbackIdx + 1;
          return {
            url,
            label: `${tDamages("captureTitle")} ${index}`,
          };
        }),
    [photos, phase, tDamages],
  );

  const panelItems: MyPhotoItem[] = [...baseLabeledItems, ...damageLabeledItems];

  const baseViewerItems = baseLabeledItems.map((it) => ({
    url: getImageUrl(it.url) ?? "",
    label: it.label,
  }));
  const damageViewerItems = damageLabeledItems.map((it) => ({
    url: getImageUrl(it.url) ?? "",
    label: it.label,
  }));

  // «Имя слота → индекс в `baseViewerItems`» — чтобы тап по конкретному
  // сиденью открывал вьювер сразу на его фото.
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
    if (baseSlots.has(SEAT_SLOTS[i].key)) return true;
    if (baseLegacyExtra === 0) return false;
    let freeBefore = 0;
    for (let j = 0; j < i; j++) {
      if (!baseSlots.has(SEAT_SLOTS[j].key)) freeBefore++;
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
    rentalId: state.rental_id,
    phase,
    category: "interior",
    remaining: baseRemaining,
    photoTitle: title,
    onUploadDone,
  });

  const damageUpload = useUploadStep({
    rentalId: state.rental_id,
    phase,
    category: "damage_interior",
    remaining: damageRemaining,
    photoTitle: tDamages("captureTitle"),
    onUploadDone,
  });

  // Polling состояния машины. На after-фазе — механик готовит машину
  // к закрытию и должен видеть, всё ли заперто. На before-фазе теперь
  // тоже включён: перед посадкой в машину для съёмки салона нужно
  // открыть замки, и LockStatusBar (mode="open") должен видеть реальный
  // статус, чтобы показать «Открыты» после успешной команды.
  const telemetry = useTelemetryWarning(state.rental_id, {
    enabled: true,
  });
  // Команда `open_locks` на before / `close_locks` на after —
  // отправляется через слайдер LockStatusBar. Один хук на оба режима,
  // pending разбираем по имени команды.
  const cmd = useSendCommand(state.rental_id);
  const openLocksPending = cmd.pending === "open_locks";

  // pending не блокирует клики (камера сериализуется cameraBusyRef,
  // PATCH'и летят параллельно). Оставлен для ошибки и стенсила.
  const error = baseUpload.error ?? damageUpload.error;
  const activeStencil = baseUpload.activeStencil ?? damageUpload.activeStencil;

  // Один скрытый <input> на оба сценария: в момент клика по слоту
  // помечаем, какому хуку отдать picked-файл.
  const fallbackInputRef = useRef<HTMLInputElement>(null);
  const pendingSlotRef = useRef<
    | {
        kind: "base";
        name: string;
        index: number;
        slotIndex: number;
      }
    | {
        kind: "damage";
        name: string;
        index: number;
        slotIndex: number;
      }
    | null
  >(null);
  const [activeAngle, setActiveAngle] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState<Set<number>>(new Set());
  const [loadingDamageSlots, setLoadingDamageSlots] = useState<Set<number>>(
    new Set(),
  );
  // Слоты, чья последняя попытка загрузки упала. Retry по тапу — fireBase
  // сам чистит failed перед новой попыткой.
  const [failedSlots, setFailedSlots] = useState<Set<number>>(new Set());
  const [failedDamageSlots, setFailedDamageSlots] = useState<Set<number>>(
    new Set(),
  );
  const cameraBusyRef = useRef(false);

  // Защита от setState после unmount — важно потому что pushFiles может
  // идти минуту, механик может уйти с шага раньше.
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

    // Верхний try/catch/finally гарантирует cleanup при любом исключении.
    // handedOffToFallback гасит finally на fallback-пути.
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
        // Форс-рефетч /overview: свежие `mechanic_photos_before/after`
        // принесут URL только что загруженного фото — слот перерисуется
        // в .slotThumb с превью.
        invalidateInspectionOverview(state.rental_id);
      } else {
        setFailed("base", slotIndex, true);
      }
    } catch (e) {
      console.error("mechanic interior fireBase failed:", e);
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
        invalidateInspectionOverview(state.rental_id);
      } else {
        setFailed("damage", slotIndex, true);
      }
    } catch (e) {
      console.error("mechanic interior fireDamage failed:", e);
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
  // при отмене. Ловим отмену через нативный `cancel` event + 90с ultimate.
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
    const targetUpload =
      pendingSlot.kind === "base" ? baseUpload : damageUpload;

    try {
      const ok = await targetUpload.pushFiles([picked[0]], slotPayload);
      if (ok) {
        if (pendingSlot.kind === "base") {
          setLocalBaseDone((prev) => new Set(prev).add(pendingSlot.name));
        } else {
          setLocalDamageDone((prev) => new Set(prev).add(pendingSlot.name));
        }
        setFailed(pendingSlot.kind, pendingSlot.slotIndex, false);
        invalidateInspectionOverview(state.rental_id);
      } else {
        setFailed(pendingSlot.kind, pendingSlot.slotIndex, true);
      }
    } catch (err) {
      console.error("mechanic interior fallback pushFiles failed:", err);
      setFailed(pendingSlot.kind, pendingSlot.slotIndex, true);
    } finally {
      removeLoading(pendingSlot.kind, pendingSlot.slotIndex);
    }
  };

  // primary активен ровно когда все 4 сиденья сняты — повреждения
  // опциональные и `damage.ok` всегда true (need=0).
  const primaryLabel =
    baseRemaining > 0
      ? tPhoto("exterior.remaining", { count: baseRemaining })
      : tFlow("next");
  const primaryDisabled = baseRemaining > 0 || !interiorEntry.ok;

  return (
    <div className={styles.wrap} data-scroll-container>
      {/* Floating-pill «Мои фото» в правом верхнем углу вьюпорта. */}
      <MyPhotosPanel items={panelItems} />

      <div className={styles.body}>
        {/* title/desc вынесены в page-header (inspection-flow). */}

        {/* На before-фазе — CTA «Открыть замки»: перед посадкой в машину
            для фото салона механику нужно открыть двери. Симметрично
            close_locks на exterior after-фазе. Slide-to-confirm тот же
            паттерн — защищает от случайного нажатия. */}
        {phase === "before" ? (
          <LockStatusBar
            data={telemetry.data}
            pending={openLocksPending}
            onClose={() => void cmd.send("open_locks")}
            mode="open"
          />
        ) : null}

        {/* На after-фазе показываем realtime-состояние машины: пока
            механик фотографирует салон при возврате, видит, всё ли
            закрыто/заперто. Polling тот же 2 с, кнопка «Обновить» —
            мгновенный refetch. */}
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

        {/* Блок «Заметили повреждение в салоне?» — необязательная докрутка
            до 6 фото в category=damage_interior. Раньше стоял выше
            carCard'а, переехал НИЖЕ: основная задача шага — отснять 4
            ракурса сидений, поэтому карточка с сиденьями идёт первой,
            а доп. снимки повреждений — после неё. */}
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
                  return (
                    <div
                      key={i}
                      className={styles.damageDone}
                      aria-hidden
                    />
                  );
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
