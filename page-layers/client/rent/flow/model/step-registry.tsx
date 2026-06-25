import type { ComponentType } from "react";
import type {
  RentalNextStep,
  RentalState,
} from "@/entities/client/rent/flow";
import { ContractStep } from "../ui/steps/contract-step";
import { PhotoStep } from "../ui/steps/photo-step";
import { GuideStep } from "../ui/steps/guide-step";
import { SettleDebtStep } from "../ui/steps/settle-debt-step";
import { CompleteStep } from "../ui/steps/complete-step";
import { StartStep } from "../ui/steps/start-step";
import { DoneStep } from "../ui/steps/done-step";

// Контракт для всех шагов rent v2. Любой шаг получает свежий state из
// сервера + rentalId. Дополнительные поля (фото из overview, машина,
// прогресс) пробрасываются контейнером.
export interface StepProps {
  state: RentalState;
  rentalId: string;
  onContinue: () => void;
  /** Вызывается после успешного PATCH /photos — фиксирует UI-позицию
   *  и обновляет overview-кэш. */
  onUploadDone?: () => void;
  progress: { steps: { key: string; label: string }[]; currentIndex: number } | null;
}

// Единственный навигатор. Любое переименование шага на бэке должно
// ронять сборку (несуществующий ключ STEP_REGISTRY).
export const STEP_REGISTRY: Record<RentalNextStep, ComponentType<StepProps>> = {
  "contract.main": (p) => (
    <ContractStep {...p} contractType="rental_main_contract" />
  ),
  "photos.before.selfie": (p) => (
    <PhotoStep {...p} phase="before" category="selfie" />
  ),
  "photos.before.exterior": (p) => (
    <PhotoStep {...p} phase="before" category="exterior" />
  ),
  "photos.before.interior": (p) => (
    <PhotoStep {...p} phase="before" category="interior" />
  ),
  "contract.handover": (p) => (
    <ContractStep {...p} contractType="appendix_7_1" />
  ),
  start: StartStep,
  "photos.after.selfie": (p) => (
    <PhotoStep {...p} phase="after" category="selfie" />
  ),
  "photos.after.interior": (p) => (
    <PhotoStep {...p} phase="after" category="interior" />
  ),
  "guide.read": GuideStep,
  "photos.after.exterior": (p) => (
    <PhotoStep {...p} phase="after" category="exterior" />
  ),
  "contract.return": (p) => (
    <ContractStep {...p} contractType="appendix_7_2" />
  ),
  settle_debt: SettleDebtStep,
  complete: CompleteStep,
};

export const DONE_COMPONENT = DoneStep;
