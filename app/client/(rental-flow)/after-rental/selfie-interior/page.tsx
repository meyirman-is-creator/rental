"use client";

import { RentalStageWrapper } from "@/widgets/rental/rental-stage-wrapper";
import { SelfieInteriorFeature } from "@/features/rental/after-rental/selfie-interior";
import { RentalStage } from "@/entities/rental";

export default function SelfieInteriorPage() {
  return (
    <RentalStageWrapper
      expectedStage={RentalStage.RETURN_SELFIE_AND_INTERIOR}
      nextLabel="Далее"
    >
      <SelfieInteriorFeature />
    </RentalStageWrapper>
  );
}
