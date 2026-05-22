"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/shared/lib/hooks";
import { RentalStageWrapper } from "@/widgets/rental/rental-stage-wrapper";
import { BookingFeature } from "@/features/rental/before-rental/booking";
import { RentalStage } from "@/entities/client/rental";
import { clearRental } from "@/entities/client/rental/model/rentalSlice";

export default function ReservedPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const handleCancel = useCallback(() => {
    dispatch(clearRental());
    router.push("/client/vehicles/map");
  }, [dispatch, router]);

  return (
    <RentalStageWrapper
      expectedStage={RentalStage.BOOKING}
      nextLabel="Осмотреть машину"
      secondaryLabel="Отменить бронь"
      onSecondary={handleCancel}
    >
      <BookingFeature />
    </RentalStageWrapper>
  );
}
