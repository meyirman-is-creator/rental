"use client";

import type { ComponentType } from "react";
import { useTranslations } from "next-intl";
import type {
  InspectionState,
  NextStep,
} from "@/entities/mechanic/inspection/v2";
import { ContractStep } from "../ui/steps/contract-step";
import { PhotoStep } from "../ui/steps/photo-step";
import { StartStep } from "../ui/steps/start-step";
import { CompleteStep } from "../ui/steps/complete-step";
import { DoneStep } from "../ui/steps/done-step";

// Контракт компонента шага: вход state + onContinue для «Далее»
// в фото-шагах.
export interface StepProps {
  state: InspectionState;
  onContinue: () => void;
}

// Каждый шаг — это обёртка под `StepProps`. Реестр типизирован как
// Record<NextStep, ComponentType<StepProps>>: пропущенный шаг
// невозможен — компилятор не пропустит.

function ContractMain({ state }: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.contract.main");
  return (
    <ContractStep
      state={state}
      contractType="rental_main_contract"
      title={t("title")}
      description={t("desc")}
    />
  );
}

function ContractHandover({ state }: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.contract.handover");
  return (
    <ContractStep
      state={state}
      contractType="appendix_7_1"
      title={t("title")}
      description={t("desc")}
    />
  );
}

function ContractReturn({ state }: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.contract.return");
  return (
    <ContractStep
      state={state}
      contractType="appendix_7_2"
      title={t("title")}
      description={t("desc")}
    />
  );
}

function BeforeSelfie({ state, onContinue }: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.photo.before.selfie");
  return (
    <PhotoStep
      state={state}
      phase="before"
      category="selfie"
      title={t("title")}
      description={t("desc")}
      onContinue={onContinue}
    />
  );
}

function BeforeExterior({ state, onContinue }: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.photo.before.exterior");
  return (
    <PhotoStep
      state={state}
      phase="before"
      category="exterior"
      title={t("title")}
      description={t("desc")}
      showOpenRetry
      onContinue={onContinue}
    />
  );
}

function BeforeInterior({ state, onContinue }: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.photo.before.interior");
  return (
    <PhotoStep
      state={state}
      phase="before"
      category="interior"
      title={t("title")}
      description={t("desc")}
      showGiveKeyRetry
      onContinue={onContinue}
    />
  );
}

function AfterSelfie({ state, onContinue }: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.photo.after.selfie");
  return (
    <PhotoStep
      state={state}
      phase="after"
      category="selfie"
      title={t("title")}
      description={t("desc")}
      onContinue={onContinue}
    />
  );
}

function AfterInterior({ state, onContinue }: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.photo.after.interior");
  return (
    <PhotoStep
      state={state}
      phase="after"
      category="interior"
      title={t("title")}
      description={t("desc")}
      onContinue={onContinue}
    />
  );
}

function AfterExterior({ state, onContinue }: StepProps) {
  const t = useTranslations("mechanicInspectionFlow.photo.after.exterior");
  return (
    <PhotoStep
      state={state}
      phase="after"
      category="exterior"
      title={t("title")}
      description={t("desc")}
      onContinue={onContinue}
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
