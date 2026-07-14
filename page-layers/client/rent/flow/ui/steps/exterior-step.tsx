"use client";

import { useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
import type { PhotoPhase } from "@/entities/client/rent/flow";
import { useRentTelemetry } from "@/features/client/rent/drive/telemetry/hooks/use-rent-telemetry";
import { useSendRentCommand } from "@/features/client/rent/flow/command/hooks/use-send-rent-command";
import { useTrackClientCommand } from "@/widgets/client/rent/shared/command-overlay";
import { usePhotoSlots } from "@/features/client/rent/flow/photos/use-photo-slots";
import { VehicleStateCard } from "@/widgets/client/rent/drive/vehicle-state";
import { LockStatusBar } from "@/widgets/client/rent/flow/lock-status-bar";
import { CarSlotsGrid } from "@/widgets/client/rent/flow/car-slots-grid";
import { DamageStrip } from "@/widgets/client/rent/flow/damage-strip";
import {
  MyPhotosPanel,
  PhotoViewer,
  StepFooter,
} from "@/widgets/client/rent/flow";
import { StencilOverlay } from "@/shared/ui/stencil-overlay";
import type { StepProps } from "../../model/step-registry";
import styles from "./exterior-step.module.scss";

interface Props extends StepProps {
  phase: PhotoPhase;
}

const BASE_SLOTS = [
  { key: "front", left: "50%", top: "8%" },
  { key: "front-left", left: "12%", top: "30%" },
  { key: "rear-left", left: "12%", top: "70%" },
  { key: "rear", left: "50%", top: "92%" },
  { key: "rear-right", left: "88%", top: "70%" },
  { key: "front-right", left: "88%", top: "30%" },
] as const;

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

  const title = t(`photo.${phase}.exterior.title`);
  // Развёрнутый заголовок для нативной камеры — в шапке экрана
  // остаётся короткий `title`.
  const cameraTitle = t(`photo.${phase}.exterior.captureLabel`);

  const slotLabel = useCallback(
    (key: string) => tPhoto(`exterior.slots.${key}` as const),
    [tPhoto],
  );
  const damageLabel = useCallback(
    (n: number) => `${tDamages("captureTitle")} ${n}`,
    [tDamages],
  );

  const fallbackInputRef = useRef<HTMLInputElement>(null);

  const slots = usePhotoSlots({
    rentalId,
    phase,
    baseKey: phase === "before" ? "before_exterior" : "after_exterior",
    damageKey:
      phase === "before" ? "before_damage_exterior" : "after_damage_exterior",
    baseCategory: "exterior",
    damageCategory: "damage_exterior",
    baseSlots: BASE_SLOTS,
    damageLimit: DAMAGE_LIMIT,
    urlSegmentBase: "car",
    urlSegmentDamage: "damage_exterior",
    photoTitle: cameraTitle,
    damagePhotoTitle: tDamages("captureTitle"),
    slotLabel,
    fallbackSlotLabel: tPhoto("exterior.slots.front"),
    damageLabel,
    checklist: state.checklist,
    onUploadDone,
    fallbackInputRef,
  });

  const primaryLabel =
    slots.baseRemaining > 0
      ? tPhoto("exterior.remaining", { count: slots.baseRemaining })
      : t("photo.next");
  const primaryDisabled = slots.baseRemaining > 0 || !slots.baseEntry?.ok;

  // На after-фазе показываем realtime-состояние машины. Авто-команда
  // `close_locks` после `guide.read` уже отработала, но клиент мог сам
  // открыть двери в паузе перед фото кузова — поэтому LockStatusBar
  // даёт ручной slide-to-confirm.
  const telemetry = useRentTelemetry(rentalId, { enabled: phase === "after" });
  const cmd = useSendRentCommand(rentalId);
  useTrackClientCommand(cmd.pending, cmd.error);
  const closeLocksPending = cmd.pending === "close_locks";

  return (
    <div className={styles.wrap} data-scroll-container>
      <MyPhotosPanel items={slots.panelItems} />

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
              onRefresh={() => void telemetry.hardRefresh()}
            />
          </>
        ) : null}

        <CarSlotsGrid
          imageSrc="/pipeline/car_exterior.png"
          slots={BASE_SLOTS}
          isSlotDone={slots.isBaseSlotDone}
          loadingSlots={slots.loadingSlots}
          failedSlots={slots.failedSlots}
          viewerItems={slots.baseViewerItems}
          slotIdxByKey={slots.baseSlotIdxByKey}
          slotLabel={slotLabel}
          onSlotClick={(i, { done, photoUrl, photoIdx }) => {
            if (done && photoIdx !== undefined && photoUrl) {
              slots.setBaseViewerIndex(photoIdx);
            } else {
              void slots.fireBase(i);
            }
          }}
        />

        <DamageStrip
          title={tDamages("title")}
          hint={tDamages("hint")}
          captureAria={tDamages("addAria")}
          damageDone={slots.damageDone}
          damageLimit={DAMAGE_LIMIT}
          viewerItems={slots.damageViewerItems}
          isDamageSlotDone={slots.isDamageSlotDone}
          loadingSlots={slots.loadingDamageSlots}
          failedSlots={slots.failedDamageSlots}
          onAdd={() => void slots.fireDamage()}
          onOpenViewer={slots.setDamageViewerIndex}
          itemLabel={(n) => `${tDamages("captureTitle")} ${n}`}
        />
      </div>

      <StepFooter
        primaryLabel={primaryLabel}
        onPrimary={onContinue}
        primaryLoading={closeLocksPending}
        primaryDisabled={primaryDisabled}
        progress={progress ?? undefined}
        hint={slots.error ? <span className={styles.err}>{slots.error}</span> : null}
      />

      <input
        ref={fallbackInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className={styles.hiddenInput}
        onChange={slots.handleFallbackChange}
      />

      <StencilOverlay
        stencil={slots.activeStencil}
        visible={!!slots.activeStencil}
        instruction={slots.captureLabel}
      />

      {slots.baseViewerIndex !== null ? (
        <PhotoViewer
          items={slots.baseViewerItems}
          index={slots.baseViewerIndex}
          onClose={() => slots.setBaseViewerIndex(null)}
          onIndexChange={slots.setBaseViewerIndex}
        />
      ) : null}
      {slots.damageViewerIndex !== null ? (
        <PhotoViewer
          items={slots.damageViewerItems}
          index={slots.damageViewerIndex}
          onClose={() => slots.setDamageViewerIndex(null)}
          onIndexChange={slots.setDamageViewerIndex}
        />
      ) : null}
    </div>
  );
}
