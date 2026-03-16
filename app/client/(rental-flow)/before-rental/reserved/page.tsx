"use client";

import { RentalStageWrapper } from "@/widgets/rental/rental-stage-wrapper";
import { BookingFeature } from "@/features/rental/before-rental/booking";
import { RentalStage } from "@/entities/rental";

export default function ReservedPage() {
  return (
    <RentalStageWrapper expectedStage={RentalStage.BOOKING} nextLabel="Продолжить">
      <BookingFeature />
    </RentalStageWrapper>
  );
}
