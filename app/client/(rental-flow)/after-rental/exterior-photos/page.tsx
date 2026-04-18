"use client";

import { RentalStageWrapper } from "@/widgets/rental/rental-stage-wrapper";
import { ExteriorPhotosFeature } from "@/features/rental/after-rental/exterior-photos";
import { RentalStage } from "@/entities/client/rental";

export default function ExteriorPhotosPage() {
  return (
    <RentalStageWrapper
      expectedStage={RentalStage.RETURN_EXTERIOR_PHOTOS}
      nextLabel="Далее"
    >
      <ExteriorPhotosFeature />
    </RentalStageWrapper>
  );
}
