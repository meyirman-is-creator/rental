"use client";

import { RentalStageWrapper } from "@/widgets/rental/rental-stage-wrapper";
import { ContractSignFeature } from "@/features/rental/before-rental/contract-sign";
import { RentalStage } from "@/entities/client/rental";

export default function ContractSignPage() {
  return (
    <RentalStageWrapper
      expectedStage={RentalStage.CONTRACT_SIGN}
      nextLabel="Подписать и продолжить"
    >
      <ContractSignFeature />
    </RentalStageWrapper>
  );
}
