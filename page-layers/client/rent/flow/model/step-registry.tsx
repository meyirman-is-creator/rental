import type { ComponentType } from "react";
import type {
  RentalNextStep,
  RentalState,
} from "@/entities/client/rent/flow";
import { ContractStep } from "../ui/steps/contract-step";
import { SelfieStep } from "../ui/steps/selfie-step";
import { ExteriorStep } from "../ui/steps/exterior-step";
import { InteriorStep } from "../ui/steps/interior-step";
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
  "photos.before.selfie": (p) => <SelfieStep {...p} phase="before" />,
  "photos.before.exterior": (p) => <ExteriorStep {...p} phase="before" />,
  "photos.before.interior": (p) => <InteriorStep {...p} phase="before" />,
  "contract.handover": (p) => (
    <ContractStep {...p} contractType="appendix_7_1" />
  ),
  start: StartStep,
  "photos.after.selfie": (p) => <SelfieStep {...p} phase="after" />,
  "photos.after.interior": (p) => <InteriorStep {...p} phase="after" />,
  "guide.read": GuideStep,
  "photos.after.exterior": (p) => <ExteriorStep {...p} phase="after" />,
  "contract.return": (p) => (
    <ContractStep {...p} contractType="appendix_7_2" />
  ),
  settle_debt: SettleDebtStep,
  complete: CompleteStep,
};

export const DONE_COMPONENT = DoneStep;
