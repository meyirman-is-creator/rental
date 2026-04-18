"use client";

import { RentalStageWrapper } from "@/widgets/rental/rental-stage-wrapper";
import { AcceptanceActFeature } from "@/features/rental/before-rental/acceptance-act";
import { RentalStage } from "@/entities/client/rental";

export default function AcceptanceActPage() {
  return (
    <RentalStageWrapper
      expectedStage={RentalStage.ACCEPTANCE_ACT_SIGN}
      nextLabel="Подписать акт и начать аренду"
    >
      <AcceptanceActFeature />
    </RentalStageWrapper>
  );
}
