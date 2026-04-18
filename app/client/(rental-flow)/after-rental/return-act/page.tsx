"use client";

import { RentalStageWrapper } from "@/widgets/rental/rental-stage-wrapper";
import { ReturnActFeature } from "@/features/rental/after-rental/return-act";
import { RentalStage } from "@/entities/client/rental";

export default function ReturnActPage() {
  return (
    <RentalStageWrapper
      expectedStage={RentalStage.RETURN_ACT_SIGN}
      nextLabel="Подписать акт возврата"
    >
      <ReturnActFeature />
    </RentalStageWrapper>
  );
}
