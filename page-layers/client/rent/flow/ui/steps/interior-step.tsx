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
import styles from "./interior-step.module.scss";

interface Props extends StepProps {
  phase: PhotoPhase;
}

const SEAT_SLOTS = [
  { key: "seat-front-left", left: "30%", top: "40%" },
  { key: "seat-front-right", left: "70%", top: "40%" },
  { key: "seat-rear-left", left: "30%", top: "72%" },
  { key: "seat-rear-right", left: "70%", top: "72%" },
] as const;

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

  const title = t(`photo.${phase}.interior.title`);
  // Развёрнутый заголовок для нативной камеры — в шапке экрана
  // остаётся короткий `title`.
  const cameraTitle = t(`photo.${phase}.interior.captureLabel`);

  const slotLabel = useCallback(
    (key: string) => tPhoto(`interior.slots.${key}` as const),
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
    baseKey: phase === "before" ? "before_interior" : "after_interior",
    damageKey:
      phase === "before" ? "before_damage_interior" : "after_damage_interior",
    baseCategory: "interior",
    damageCategory: "damage_interior",
    baseSlots: SEAT_SLOTS,
    damageLimit: DAMAGE_LIMIT,
    urlSegmentBase: "interior",
    urlSegmentDamage: "damage_interior",
    photoTitle: cameraTitle,
    damagePhotoTitle: tDamages("captureTitle"),
    slotLabel,
    fallbackSlotLabel: tPhoto("interior.slots.seat-front-left"),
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

  // Телеметрия и manual close_locks нужны только на after-фазе:
  //   - на before рент ещё RESERVED, endpoint `/command` возвращает 409
  //     `rental_not_in_use`, слайдер физически не работает;
  //   - двери на before уже открыл автомат при подписи
  //     `rental_main_contract` (open_locks), клиенту нечего дёргать;
  //   - на after перед exterior/complete полезно уметь ручной
  //     close_locks retry (Bug 8 разрешил его после guide.ack).
  const telemetry = useRentTelemetry(rentalId, {
    enabled: phase === "after",
  });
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
          imageSrc="/pipeline/car_interior.png"
          slots={SEAT_SLOTS}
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
          retryImageInitialDelayMs={0}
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
          retryImageInitialDelayMs={0}
        />
      </div>

      <StepFooter
        primaryLabel={primaryLabel}
        onPrimary={onContinue}
        primaryLoading={phase === "after" ? closeLocksPending : false}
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
