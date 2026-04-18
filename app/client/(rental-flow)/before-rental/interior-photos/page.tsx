"use client";

import { RentalStageWrapper } from "@/widgets/rental/rental-stage-wrapper";
import { InteriorPhotosFeature } from "@/features/rental/before-rental/interior-photos";
import { RentalStage } from "@/entities/client/rental";

export default function InteriorPhotosPage() {
  return (
    <RentalStageWrapper
      expectedStage={RentalStage.INTERIOR_PHOTOS}
      nextLabel="Далее"
    >
      <InteriorPhotosFeature />
    </RentalStageWrapper>
  );
}
