"use client";

import { useMemo, useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { Camera, Check, Loader2, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import type {
  InspectionState,
  PhotoPhase,
} from "@/entities/mechanic/inspection/flow";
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
import styles from "./exterior-step.module.scss";

// Slot из URL: `/slot_<name>_<index>/`. Совпадает с regex'ом на бэке.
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
  /** Все URL-ы фото механика этой фазы. Шаг сам фильтрует exterior. */
  photos: string[];
}

// 6 базовых ракурсов по часовой стрелке от капота через левую сторону.
// Порядок задан UX-требованием — это и нумерация кнопок (1..6), которую
// видит механик. Координаты в процентах от карточки — вёрстка стабильна
// на любом экране, кнопка центрирована через `translate(-50%, -50%)`.
const BASE_SLOTS: Array<{ left: string; top: string; key: string }> = [
  { key: "front", left: "50%", top: "8%" },         // 1
  { key: "front-left", left: "12%", top: "30%" },   // 2
  { key: "rear-left", left: "12%", top: "70%" },    // 3
  { key: "rear", left: "50%", top: "92%" },         // 4
  { key: "rear-right", left: "88%", top: "70%" },   // 5
  { key: "front-right", left: "88%", top: "30%" },  // 6
];

const BASE_TOTAL = BASE_SLOTS.length;
const DAMAGE_LIMIT = 6;

// Шаг «Фото кузова». 6 базовых ракурсов → category=exterior; кнопка «+»
// в блоке «Заметили повреждение?» → category=damage_exterior. Бэк
// различает их по пути (`/mechanic/{phase}/car/` vs
// `/mechanic/{phase}/damage_exterior/`) и отдаёт счётчики в `state.checklist`.
//
// После каждого PATCH `onUploadDone` фиксирует UI-позицию степпера,
// чтобы свежий `next_step` не утаскивал вперёд — механик может посмотреть
// и при желании догрузить ещё повреждения.
export function ExteriorStep({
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
  const tDamages = useTranslations("mechanicInspectionFlow.photo.damages");

  const exteriorKey = phase === "before" ? "before_exterior" : "after_exterior";
  const damageKey =
    phase === "before" ? "before_damage_exterior" : "after_damage_exterior";

  const exteriorEntry = state.checklist[exteriorKey];
  const damageEntry = state.checklist[damageKey];

  // Локальный трекинг кликов: пока бэк не вернул slots-массив
  // (после рефетча), помним имена ракурсов, на которые механик
  // нажал. На refetch объединяем с бэковыми `slots` — дубли не
  // важны (Set).
  const [localBaseDone, setLocalBaseDone] = useState<Set<string>>(new Set());
  const [localDamageDone, setLocalDamageDone] = useState<Set<string>>(
    new Set(),
  );

  // Бэк отдаёт `slots` — список снятых ракурсов («front-right», …).
  // Объединяем с локальным трекером, чтобы галочка появлялась сразу
  // на нажатой кнопке, не дожидаясь нового state.
  const baseSlots = new Set<string>([
    ...exteriorEntry.slots,
    ...localBaseDone,
  ]);
  const damageSlots = new Set<string>([
    ...damageEntry.slots,
    ...localDamageDone,
  ]);

  // Старые осмотры (URL без префикса `slot_*_*__`) дают have>0 при
  // пустых slots. Чтобы UI не врал, добиваем «первые N свободных
  // слотов в порядке BASE_SLOTS» (т.е. в порядке UI). Это лучший
  // bestguess, но он применяется ТОЛЬКО к legacy-«анонимным» фото —
  // именованные slots всегда в приоритете.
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

  // Базовые URL-ы кузова + damage этой фазы. Каждому подписываем
  // человекочитаемую подпись по slot'у из URL'а: «Передний правый
  // угол», «Повреждение 3» и т.п.
  const baseLabeledItems: MyPhotoItem[] = photos
    .filter((p) =>
      p.replace(/\\/g, "/").includes(`/mechanic/${phase}/car/`),
    )
    .map((url) => {
      const slot = extractSlot(url);
      const label = slot
        ? tPhoto(`exterior.slots.${slot.name}` as const, {})
        : tPhoto("exterior.slots.front" as const, {});
      return { url, label };
    });

  const damageLabeledItems: MyPhotoItem[] = photos
    .filter((p) =>
      p.replace(/\\/g, "/").includes(`/mechanic/${phase}/damage_exterior/`),
    )
    .map((url, fallbackIdx) => {
      const slot = extractSlot(url);
      const index = slot ? slot.index : fallbackIdx + 1;
      return {
        url,
        label: `${tDamages("captureTitle")} ${index}`,
      };
    });

  const panelItems: MyPhotoItem[] = [...baseLabeledItems, ...damageLabeledItems];

  // Items для фуллскрин-вьювера с уже разрешёнными абсолютными URL'ами.
  const baseViewerItems = baseLabeledItems.map((it) => ({
    url: getImageUrl(it.url) ?? "",
    label: it.label,
  }));
  const damageViewerItems = damageLabeledItems.map((it) => ({
    url: getImageUrl(it.url) ?? "",
    label: it.label,
  }));

  // Маппинг «имя ракурса → индекс в `baseViewerItems`» — нужен, чтобы
  // тап по конкретной кнопке-слоту открывал вьювер сразу на её фото.
  const baseSlotIdxByKey = new Map<string, number>();
  baseLabeledItems.forEach((it, i) => {
    const slot = extractSlot(it.url);
    if (slot) baseSlotIdxByKey.set(slot.name, i);
  });

  // Тот же PhotoViewer переиспользуется (`widgets/.../my-photos`).
  // Здесь только два независимых состояния — для базы и для damage.
  const [baseViewerIndex, setBaseViewerIndex] = useState<number | null>(null);
  const [damageViewerIndex, setDamageViewerIndex] = useState<number | null>(
    null,
  );

  // «Сколько свободных слотов до индекса i» — для расчёта legacy-добивки.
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
    rentalId: state.rental_id,
    phase,
    category: "exterior",
    remaining: baseRemaining,
    photoTitle: title,
    onUploadDone,
  });

  const damageUpload = useUploadStep({
    rentalId: state.rental_id,
    phase,
    category: "damage_exterior",
    remaining: damageRemaining,
    photoTitle: tDamages("captureTitle"),
    onUploadDone,
  });

  // Polling состояния машины: только на after-фазе (механик готовит
  // машину к закрытию и должен видеть, всё ли заперто). На before —
  // машина в SERVICE, статус замков не релевантен для UX.
  const telemetry = useTelemetryWarning(state.rental_id, {
    enabled: phase === "after",
  });

  // На after-фазе: после фото кузова при переходе «Далее» бэк ждёт
  // закрытые замки. Закрытие управляется руками через LockStatusBar
  // (кнопка «Закрыть двери», когда замки открыты) — на «Далее» команду
  // не дублируем, чтобы избежать двойного POST /command.
  const cmd = useSendCommand(state.rental_id);
  const closeLocksPending = cmd.pending === "close_locks";

  // pending больше не блокирует клики (камера сериализуется через
  // cameraBusyRef, PATCH'ы летят параллельно). Оставлен только для
  // ошибки и стенсила.
  const error = baseUpload.error ?? damageUpload.error;
  const activeStencil = baseUpload.activeStencil ?? damageUpload.activeStencil;

  // Один скрытый <input> на оба сценария: в момент клика по слоту
  // запоминаем, какому хуку отдать picked-файл (база или повреждение).
  const fallbackInputRef = useRef<HTMLInputElement>(null);
  // Какой именно ракурс ждёт фолбэк-аплоада — нужен, чтобы после
  // выбора файла через скрытый input пометить нужный слот локально
  // и снять с него лоадер.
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
  // Set индексов слотов, по которым сейчас идёт аплоад. Камера занята
  // одна за раз (нативка / file picker), но PATCH'и могут лететь
  // параллельно — лоадер остаётся на каждом отправленном слоте, пока
  // бэк не ответит.
  const [loadingSlots, setLoadingSlots] = useState<Set<number>>(new Set());
  const [loadingDamageSlots, setLoadingDamageSlots] = useState<Set<number>>(
    new Set(),
  );
  // Камера/file-picker сериализуется этим рефом — две съёмки в один
  // момент невозможны (один сенсор, один диалог). А вот upload —
  // параллельный.
  const cameraBusyRef = useRef(false);

  const addLoading = (kind: "base" | "damage", i: number) => {
    if (kind === "base") {
      setLoadingSlots((prev) => new Set(prev).add(i));
    } else {
      setLoadingDamageSlots((prev) => new Set(prev).add(i));
    }
  };
  const removeLoading = (kind: "base" | "damage", i: number) => {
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

  const captureLabel = useMemo(() => {
    if (!activeAngle) return title;
    return `${title}: ${activeAngle}`;
  }, [activeAngle, title]);

  const fireBase = async (slotIndex: number) => {
    // Камера занята другим кадром — игнор. Сам апдейт уже в полёте
    // (loadingSlots) НЕ блокирует новый клик.
    if (cameraBusyRef.current) return;
    if (isBaseSlotDone(slotIndex)) return;
    if (loadingSlots.has(slotIndex)) return;

    const slot = BASE_SLOTS[slotIndex];
    const slotPayload = { name: slot.key, index: slotIndex + 1 };

    setActiveAngle(tPhoto(`exterior.slots.${slot.key}` as const));
    addLoading("base", slotIndex);
    cameraBusyRef.current = true;
    pendingSlotRef.current = {
      kind: "base",
      name: slot.key,
      index: slotPayload.index,
      slotIndex,
    };

    const cap = await baseUpload.captureOnly({ count: 1 });
    setActiveAngle(null);
    cameraBusyRef.current = false;

    if (cap.kind === "fallback") {
      // Откроем file picker. handleFallbackChange снимет лоадер.
      fallbackInputRef.current?.click();
      return;
    }
    if (cap.kind === "empty") {
      removeLoading("base", slotIndex);
      pendingSlotRef.current = null;
      return;
    }

    // Fire-and-forget: PATCH полетит в фоне, механик уже может тапнуть
    // другой слот. Лоадер остаётся, пока PATCH не вернётся.
    void baseUpload
      .pushFiles(cap.files, slotPayload)
      .then((ok) => {
        if (ok) {
          setLocalBaseDone((prev) => new Set(prev).add(slot.key));
        }
      })
      .finally(() => {
        removeLoading("base", slotIndex);
        if (pendingSlotRef.current?.slotIndex === slotIndex) {
          pendingSlotRef.current = null;
        }
      });
  };

  const fireDamage = async () => {
    if (cameraBusyRef.current) return;
    if (damageDone >= DAMAGE_LIMIT) return;
    const slotIndex = damageDone; // следующий незакрытый
    if (loadingDamageSlots.has(slotIndex)) return;

    const damageNumber = damageDone + 1; // 1..6
    const slotName = `damage_${damageNumber}`;
    const slotPayload = { name: slotName, index: damageNumber };

    setActiveAngle(tDamages("captureTitle"));
    addLoading("damage", slotIndex);
    cameraBusyRef.current = true;
    pendingSlotRef.current = {
      kind: "damage",
      name: slotName,
      index: damageNumber,
      slotIndex,
    };

    const cap = await damageUpload.captureOnly({ count: 1 });
    setActiveAngle(null);
    cameraBusyRef.current = false;

    if (cap.kind === "fallback") {
      fallbackInputRef.current?.click();
      return;
    }
    if (cap.kind === "empty") {
      removeLoading("damage", slotIndex);
      pendingSlotRef.current = null;
      return;
    }

    void damageUpload
      .pushFiles(cap.files, slotPayload)
      .then((ok) => {
        if (ok) {
          setLocalDamageDone((prev) => new Set(prev).add(slotName));
        }
      })
      .finally(() => {
        removeLoading("damage", slotIndex);
        if (pendingSlotRef.current?.slotIndex === slotIndex) {
          pendingSlotRef.current = null;
        }
      });
  };

  const handleFallbackChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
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

    void targetUpload
      .pushFiles([picked[0]], slotPayload)
      .then((ok) => {
        if (ok) {
          if (pendingSlot.kind === "base") {
            setLocalBaseDone((prev) => new Set(prev).add(pendingSlot.name));
          } else {
            setLocalDamageDone((prev) => new Set(prev).add(pendingSlot.name));
          }
        }
      })
      .finally(() => {
        removeLoading(pendingSlot.kind, pendingSlot.slotIndex);
      });
  };

  // primary активен ровно когда все 6 базовых ракурсов сняты —
  // повреждения опциональные и `damage.ok` всегда true (need=0).
  const primaryLabel =
    baseRemaining > 0
      ? tPhoto("exterior.remaining", { count: baseRemaining })
      : tFlow("next");
  const primaryDisabled = baseRemaining > 0 || !exteriorEntry.ok;

  return (
    <div className={styles.wrap} data-scroll-container>
      {/* Floating-pill «Мои фото» в правом верхнем углу вьюпорта.
          Включает фото кузова и фото повреждений — с подписями. */}
      <MyPhotosPanel items={panelItems} />

      <div className={styles.body}>
        {/* title/desc вынесены в page-header (inspection-flow). */}

        {/* На after-фазе: телеметрия + явная полоса замков. Замки —
            приоритетный индикатор перед фото кузова: они должны быть
            закрыты к моменту перехода на contract.return. LockStatusBar
            показывает крупный статус и кнопку «Закрыть замки», когда
            двери открыты; VehicleStateCard дублирует другие проверки
            в горизонтальной авто-marquee. */}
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
            // URL фото этого ракурса (если бэк уже отдал его в overview).
            // Может отсутствовать сразу после съёмки — пока overview не
            // refetch'нулся; в этом случае рисуем галочку как fallback.
            const photoIdx = baseSlotIdxByKey.get(slot.key);
            const photoUrl =
              photoIdx !== undefined ? baseViewerItems[photoIdx]?.url : null;

            // Взаимоисключающие state-классы: loading / thumb / done / empty.
            const stateCls = isLoading
              ? styles.slotLoading
              : done && photoUrl
                ? styles.slotThumb
                : done
                  ? styles.slotDone
                  : styles.slotEmpty;
            const onClick = () => {
              if (done && photoIdx !== undefined && photoUrl) {
                setBaseViewerIndex(photoIdx);
              } else {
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
                ) : done && photoUrl ? (
                  // Под фото — акцентная галочка как fallback. Пока
                  // RetryImage в холде (2s) и в ретраях, картинка
                  // невидима (opacity 0), родительский акцент-фон с
                  // галочкой даёт визуальный сигнал «снято». Когда
                  // картинка догрузилась — она плавно появляется
                  // поверх галочки.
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
                        // Все ретраи исчерпаны — img уже opacity 0,
                        // галочка-fallback остаётся видна. Класс
                        // `.slotThumbBroken` усиливает фон, чтоб
                        // явно сигнализировать «фото есть, но не
                        // доехало».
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

        {/* Блок «Заметили повреждение?» — необязательная докрутка до 6 фото.
            Раньше стоял ВЫШЕ carCard'а; переехал НИЖЕ: основная задача
            шага — 6 базовых ракурсов кузова, поэтому карточка с машиной
            идёт первой, а доп. снимки повреждений — после неё. Симметрично
            с interior-step. */}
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
                // Если URL-а ещё нет (только что сняли, overview не успел
                // обновиться) — рендерим плашку как fallback. Иначе —
                // тапабельная миниатюра, которая открывает фуллскрин.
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
                        // Все ретраи исчерпаны — прячем <img>, фон
                        // `.damageThumb` (акцент) даёт визуальный
                        // сигнал «фото есть».
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </button>
                );
              }
              if (i === damageDone) {
                const isLoading = loadingDamageSlots.has(i);
                return (
                  <button
                    key={i}
                    type="button"
                    className={`${styles.damageAdd} ${isLoading ? styles.damageAddLoading : ""}`}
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
