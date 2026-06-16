"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Camera, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import type {
  InspectionState,
  PhotoPhase,
} from "@/entities/mechanic/inspection/flow";
import { useUploadStep } from "@/features/mechanic/inspection/flow/photos/hooks/use-upload-step";
import {
  StepFooter,
  type StepFooterProgress,
} from "@/widgets/mechanic/inspection/flow/step-footer/ui/step-footer";
import { StencilOverlay } from "@/shared/ui/stencil-overlay";
import { PhotoStepSkeleton } from "@/widgets/mechanic/inspection/flow/skeleton";
import {
  MyPhotosPanel,
  type MyPhotoItem,
} from "@/widgets/mechanic/inspection/flow/my-photos";
import styles from "./interior-step.module.scss";

interface Props {
  state: InspectionState;
  phase: PhotoPhase;
  title: string;
  description: string;
  onContinue: () => void;
  onUploadDone: () => void;
  progress: StepFooterProgress | null;
  photos: string[];
}

const DAMAGE_INTERIOR_LIMIT = 6;

// Шаг «Фото салона». Базовые фото грузятся через category=interior,
// повреждения салона — через отдельную category=damage_interior (тот
// же блок «Заметили повреждение?», что в кузове). После каждого PATCH
// `onUploadDone` лочит UI-позицию степпера, чтобы свежий `next_step`
// не утаскивал на следующий шаг — механик может догрузить повреждения.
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

  const have = interiorEntry.have;
  const need = interiorEntry.need;
  const ok = interiorEntry.ok;
  const remaining = Math.max(0, need - have);

  const damageDone = Math.min(damageEntry.have, DAMAGE_INTERIOR_LIMIT);
  const damageRemaining = Math.max(0, DAMAGE_INTERIOR_LIMIT - damageDone);

  const baseUpload = useUploadStep({
    rentalId: state.rental_id,
    phase,
    category: "interior",
    remaining,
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

  const pending = baseUpload.pending || damageUpload.pending;
  const error = baseUpload.error ?? damageUpload.error;
  const activeStencil = baseUpload.activeStencil ?? damageUpload.activeStencil;

  // Скрытый <input> — общий, target выставляется в момент клика.
  const fallbackInputRef = useRef<HTMLInputElement>(null);
  const fallbackTargetRef = useRef<
    ((files: File[]) => Promise<unknown>) | null
  >(null);
  const [activeAngle, setActiveAngle] = useState<string | null>(null);

  const fireBase = async () => {
    if (pending) return;
    setActiveAngle(title);
    fallbackTargetRef.current = (files) => baseUpload.uploadPicked(files);
    const r = await baseUpload.captureAndUpload({ count: 1 });
    setActiveAngle(null);
    if (r?.kind === "fallback") fallbackInputRef.current?.click();
  };

  const fireDamage = async () => {
    if (pending) return;
    if (damageDone >= DAMAGE_INTERIOR_LIMIT) return;
    setActiveAngle(tDamages("captureTitle"));
    fallbackTargetRef.current = (files) => damageUpload.uploadPicked(files);
    const r = await damageUpload.captureAndUpload({ count: 1 });
    setActiveAngle(null);
    if (r?.kind === "fallback") fallbackInputRef.current?.click();
  };

  const handleFallbackChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!picked.length) return;
    const target = fallbackTargetRef.current;
    fallbackTargetRef.current = null;
    if (!target) return;
    await target([picked[0]]);
  };

  const total = Math.max(need, have, need || 4);
  const cells: Array<"have" | "empty"> = [];
  for (let i = 0; i < have; i++) cells.push("have");
  for (let i = have; i < total; i++) cells.push("empty");

  const primaryLabel =
    remaining > 0
      ? tPhoto("exterior.remaining", { count: remaining })
      : tFlow("next");

  return (
    <div className={styles.wrap}>
      {/* Floating-pill «Мои фото» в правом верхнем углу вьюпорта. */}
      <MyPhotosPanel
        items={photos
          .filter((p) =>
            p.replace(/\\/g, "/").includes(`/mechanic/${phase}/interior/`),
          )
          .map<MyPhotoItem>((url, i) => ({
            url,
            label: `${title} ${i + 1}`,
          }))}
      />

      {pending ? (
        <PhotoStepSkeleton cells={total} />
      ) : (
        <div className={styles.body}>
          <header className={styles.header}>
            <h2 className={styles.title}>{title}</h2>
            <p className={styles.desc}>{description}</p>
          </header>

          <div className={styles.grid}>
            {cells.map((c, i) => (
              <div
                key={i}
                className={`${styles.cell} ${c === "have" ? styles.cellHave : styles.cellEmpty}`}
                aria-hidden
              />
            ))}
          </div>

          <button
            type="button"
            className={styles.captureBtn}
            onClick={() => void fireBase()}
            disabled={pending}
          >
            {have === 0 ? (
              <Camera size={20} aria-hidden />
            ) : (
              <Plus size={20} aria-hidden />
            )}
            <span>{have === 0 ? tPhoto("capture") : tPhoto("addMore")}</span>
          </button>

          {/* Блок «Заметили повреждение в салоне?» — отдельная категория
              damage_interior, до 6 опциональных фото. */}
          <section className={styles.damages}>
            <div className={styles.damagesHead}>
              <div className={styles.damagesText}>
                <h3 className={styles.damagesTitle}>{tDamages("title")}</h3>
                <p className={styles.damagesHint}>{tDamages("hint")}</p>
              </div>
              <span className={styles.damagesCounter}>
                {damageDone} / {DAMAGE_INTERIOR_LIMIT}
              </span>
            </div>

            <div className={styles.damagesRow}>
              {Array.from({ length: DAMAGE_INTERIOR_LIMIT }).map((_, i) => {
                const done = i < damageDone;
                if (done) {
                  return (
                    <div key={i} className={styles.damageDone} aria-hidden />
                  );
                }
                if (i === damageDone) {
                  return (
                    <button
                      key={i}
                      type="button"
                      className={styles.damageAdd}
                      onClick={() => void fireDamage()}
                      disabled={pending}
                      aria-label={tDamages("addAria")}
                    >
                      <Plus size={22} strokeWidth={2} aria-hidden />
                    </button>
                  );
                }
                return (
                  <div key={i} className={styles.damageSlot} aria-hidden />
                );
              })}
            </div>
          </section>
        </div>
      )}

      <StepFooter
        primaryLabel={primaryLabel}
        onPrimary={onContinue}
        primaryDisabled={remaining > 0 || !ok}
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
        instruction={activeAngle ?? title}
      />
    </div>
  );
}
