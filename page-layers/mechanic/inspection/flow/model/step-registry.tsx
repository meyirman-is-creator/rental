"use client";

import type { ComponentType } from "react";
import { useTranslations } from "next-intl";
import type {
  InspectionState,
  NextStep,
} from "@/entities/mechanic/inspection/flow";
import type { StepFooterProgress } from "@/widgets/mechanic/inspection/flow/step-footer/ui/step-footer";
import { ContractStep } from "../ui/steps/contract-step";
import { SelfieStep } from "../ui/steps/selfie-step";
import { ExteriorStep } from "../ui/steps/exterior-step";
import { InteriorStep } from "../ui/steps/interior-step";
import { StartStep } from "../ui/steps/start-step";
import { CompleteStep } from "../ui/steps/complete-step";
import { DoneStep } from "../ui/steps/done-step";

// Контракт компонента шага: вход state + onContinue для «Далее»
// в фото-шагах + onUploadDone для фиксации UI-позиции после каждого
// PATCH /photos (чтобы бэк со свежим next_step не утаскивал вперёд)
// + progress для нижней прогресс-шапки.
export interface StepProps {
  state: InspectionState;
  onContinue: () => void;
  onUploadDone: () => void;
  progress: StepFooterProgress | null;
  /** Все URL-ы фото механика в before-фазе. Шаг сам фильтрует по
   * своей подкатегории для панели «Мои фото». */
  photosBefore: string[];
  /** То же для after-фазы. */
  photosAfter: string[];
}

// Каждый шаг — это обёртка под `StepProps`. Реестр типизирован как
// Record<NextStep, ComponentType<StepProps>>: пропущенный шаг
// невозможен — компилятор не пропустит.

function ContractMain({ state, progress }: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.contract.main");
  return (
    <ContractStep
      state={state}
      contractType="rental_main_contract"
      title={t("title")}
      description={t("desc")}
      progress={progress}
    />
  );
}

function ContractHandover({ state, progress }: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.contract.handover");
  return (
    <ContractStep
      state={state}
      contractType="appendix_7_1"
      title={t("title")}
      description={t("desc")}
      progress={progress}
    />
  );
}

function ContractReturn({ state, progress }: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.contract.return");
  return (
    <ContractStep
      state={state}
      contractType="appendix_7_2"
      title={t("title")}
      description={t("desc")}
      progress={progress}
    />
  );
}

function BeforeSelfie({
  state,
  onContinue,
  onUploadDone,
  progress,
  photosBefore,
}: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.photo.before.selfie");
  return (
    <SelfieStep
      state={state}
      phase="before"
      title={t("title")}
      description={t("desc")}
      onContinue={onContinue}
      onUploadDone={onUploadDone}
      progress={progress}
      photos={photosBefore}
    />
  );
}

function BeforeExterior({
  state,
  onContinue,
  onUploadDone,
  progress,
  photosBefore,
}: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.photo.before.exterior");
  return (
    <ExteriorStep
      state={state}
      phase="before"
      title={t("title")}
      description={t("desc")}
      onContinue={onContinue}
      onUploadDone={onUploadDone}
      progress={progress}
      photos={photosBefore}
    />
  );
}

function BeforeInterior({
  state,
  onContinue,
  onUploadDone,
  progress,
  photosBefore,
}: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.photo.before.interior");
  return (
    <InteriorStep
      state={state}
      phase="before"
      title={t("title")}
      description={t("desc")}
      onContinue={onContinue}
      onUploadDone={onUploadDone}
      progress={progress}
      photos={photosBefore}
    />
  );
}

function AfterSelfie({
  state,
  onContinue,
  onUploadDone,
  progress,
  photosAfter,
}: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.photo.after.selfie");
  return (
    <SelfieStep
      state={state}
      phase="after"
      title={t("title")}
      description={t("desc")}
      onContinue={onContinue}
      onUploadDone={onUploadDone}
      progress={progress}
      photos={photosAfter}
    />
  );
}

function AfterInterior({
  state,
  onContinue,
  onUploadDone,
  progress,
  photosAfter,
}: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.photo.after.interior");
  return (
    <InteriorStep
      state={state}
      phase="after"
      title={t("title")}
      description={t("desc")}
      onContinue={onContinue}
      onUploadDone={onUploadDone}
      progress={progress}
      photos={photosAfter}
    />
  );
}

function AfterExterior({
  state,
  onContinue,
  onUploadDone,
  progress,
  photosAfter,
}: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.photo.after.exterior");
  return (
    <ExteriorStep
      state={state}
      phase="after"
      title={t("title")}
      description={t("desc")}
      onContinue={onContinue}
      onUploadDone={onUploadDone}
      progress={progress}
      photos={photosAfter}
    />
  );
}

export const STEP_REGISTRY: Record<NextStep, ComponentType<StepProps>> = {
  "contract.main": ContractMain,
  "photos.before.selfie": BeforeSelfie,
  "photos.before.exterior": BeforeExterior,
  "photos.before.interior": BeforeInterior,
  "contract.handover": ContractHandover,
  start: StartStep,
  "photos.after.selfie": AfterSelfie,
  "photos.after.interior": AfterInterior,
  "photos.after.exterior": AfterExterior,
  "contract.return": ContractReturn,
  complete: CompleteStep,
};

export const DONE_COMPONENT = DoneStep;
