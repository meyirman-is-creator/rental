"use client";

import { RentalStageWrapper } from "@/widgets/rental/rental-stage-wrapper";
import { SelfieExteriorFeature } from "@/features/rental/before-rental/selfie-exterior";
import { RentalStage } from "@/entities/client/rental";

export default function SelfieExteriorPage() {
  return (
    <RentalStageWrapper
      expectedStage={RentalStage.SELFIE_AND_EXTERIOR_PHOTOS}
      nextLabel="Далее"
    >
      <SelfieExteriorFeature />
    </RentalStageWrapper>
  );
}
