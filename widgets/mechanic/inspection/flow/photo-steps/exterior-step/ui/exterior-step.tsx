"use client";

import { useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type {
  InspectionState,
  PhotoPhase,
} from "@/entities/mechanic/inspection/flow";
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
import { getImageUrl } from "@/shared/utils/imageUtils";
import {
  PhotoSlotsGrid,
  DamagePanel,
} from "@/widgets/mechanic/inspection/flow/photo-steps/_shared";
import { BASE_SLOTS, DAMAGE_LIMIT, extractSlot } from "../lib/slots";
import { useExteriorStep } from "../model/use-exterior-step";
import styles from "./exterior-step.module.scss";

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

// Шаг «Фото кузова». 6 базовых ракурсов → category=exterior; кнопка «+»
// в блоке «Заметили повреждение?» → category=damage_exterior. Логика
// вынесена в useExteriorStep, здесь только рендер.
export function ExteriorStep({
  state,
  phase,
  title,
  onContinue,
  onUploadDone,
  progress,
  photos,
}: Props) {
  const tFlow = useTranslations("mechanicInspectionFlow");
  const tPhoto = useTranslations("mechanicInspectionFlow.photo");
  const tDamages = useTranslations("mechanicInspectionFlow.photo.damages");

  const fallbackInputRef = useRef<HTMLInputElement>(null);

  const step = useExteriorStep({
    state,
    phase,
    photoTitle: title,
    damagePhotoTitle: tDamages("captureTitle"),
    onUploadDone,
    fallbackInputRef,
  });

  const baseLabeledItems: MyPhotoItem[] = photos
    .filter((p) => p.replace(/\\/g, "/").includes(`/mechanic/${phase}/car/`))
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
      return { url, label: `${tDamages("captureTitle")} ${index}` };
    });

  const panelItems: MyPhotoItem[] = [
    ...baseLabeledItems,
    ...damageLabeledItems,
  ];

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

  const captureLabel = useMemo(() => {
    if (!step.activeAngle) return title;
    if (step.activeAngle === "damage")
      return `${title}: ${tDamages("captureTitle")}`;
    return `${title}: ${tPhoto(`exterior.slots.${step.activeAngle}` as const)}`;
  }, [step.activeAngle, title, tPhoto, tDamages]);

  const primaryLabel =
    step.baseRemaining > 0
      ? tPhoto("exterior.remaining", { count: step.baseRemaining })
      : tFlow("next");
  const primaryDisabled = step.baseRemaining > 0 || !step.exteriorEntry.ok;

  return (
    <div className={styles.wrap} data-scroll-container>
      <MyPhotosPanel items={panelItems} />

      <div className={styles.body}>
        {phase === "after" ? (
          <>
            <LockStatusBar
              data={step.telemetry.data}
              pending={step.closeLocksPending}
              onClose={() => void step.cmd.send("close_locks")}
            />
            <VehicleStateCard
              data={step.telemetry.data}
              pending={step.telemetry.pending}
              onRefresh={() => void step.telemetry.hardRefresh()}
            />
          </>
        ) : null}

        <PhotoSlotsGrid
          bgImage="/pipeline/car_exterior.png"
          slots={BASE_SLOTS}
          getSlotLabel={(slot, i) =>
            `${i + 1}. ${tPhoto(`exterior.slots.${slot.key}` as const)}`
          }
          slotIdxByKey={baseSlotIdxByKey}
          getPhotoUrl={(photoIdx) => baseViewerItems[photoIdx]?.url}
          isSlotDone={step.isBaseSlotDone}
          isSlotLoading={(i) => step.loadingSlots.has(i)}
          isSlotFailed={(i) => step.failedSlots.has(i)}
          onCapture={(i) => void step.fireBase(i)}
          onOpenViewer={setBaseViewerIndex}
        />

        <DamagePanel
          title={tDamages("title")}
          hint={tDamages("hint")}
          addAriaLabel={tDamages("addAria")}
          captureItemLabel={(n) => `${tDamages("captureTitle")} ${n}`}
          damageDone={step.damageDone}
          damageLimit={DAMAGE_LIMIT}
          photoUrls={damageViewerItems.map((it) => it.url)}
          isDamageSlotLoading={(i) => step.loadingDamageSlots.has(i)}
          isDamageSlotFailed={(i) => step.failedDamageSlots.has(i)}
          onFire={() => void step.fireDamage()}
          onOpenViewer={setDamageViewerIndex}
        />
      </div>

      <StepFooter
        primaryLabel={primaryLabel}
        onPrimary={onContinue}
        primaryLoading={step.closeLocksPending}
        primaryDisabled={primaryDisabled}
        progress={progress ?? undefined}
        hint={
          step.error ? <span className={styles.err}>{step.error}</span> : null
        }
      />

      <input
        ref={fallbackInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className={styles.hiddenInput}
        onChange={step.handleFallbackChange}
      />

      <StencilOverlay
        stencil={step.activeStencil}
        visible={!!step.activeStencil}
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
