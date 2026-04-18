"use client";

import { RentalStageWrapper } from "@/widgets/rental/rental-stage-wrapper";
import { ActiveRentalFeature } from "@/features/rental/active-rental";
import { RentalStage } from "@/entities/client/rental";

export default function ActiveRentalPage() {
  return (
    <RentalStageWrapper expectedStage={RentalStage.ACTIVE_RENTAL} hideNext>
      <ActiveRentalFeature />
    </RentalStageWrapper>
  );
}
