"use client";

import { RentalStageWrapper } from "@/widgets/rental/rental-stage-wrapper";
import { FinishRentalFeature } from "@/features/rental/after-rental/finish";
import { RentalStage } from "@/entities/client/rental";

export default function FinishPage() {
  return (
    <RentalStageWrapper
      expectedStage={RentalStage.RATING_AND_FINISH}
      nextLabel="Завершить аренду"
    >
      <FinishRentalFeature />
    </RentalStageWrapper>
  );
}
