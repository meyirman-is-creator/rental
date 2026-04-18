import type { Rental, RentalOrigin, RentalTariffType } from "../model/types";
import { RentalStage } from "../model/types";
import { getNextStage } from "../lib/getStageNavigation";

export function createMockRental(
  carId: string,
  userId: string,
  origin: RentalOrigin = "direct",
  deliveryOrderId?: string,
  selectedTariff: RentalTariffType = "minute"
): Rental {
  return {
    id: `rental-${Date.now()}`,
    carId,
    userId,
    status: "RESERVED",
    stage: RentalStage.BOOKING,
    context: {
      origin,
      deliveryOrderId,
      entryPoint: origin === "delivery" ? "delivery" : "map",
    },
    selectedTariff,
    startedAt: null,
    finishedAt: null,
    totalPrice: null,
    balance: 50000,
    rating: null,
    comment: null,
    photoBeforeSelfieUploaded: false,
    photoBeforeCarUploaded: false,
    photoBeforeInteriorUploaded: false,
    photoAfterSelfieUploaded: false,
    photoAfterCarUploaded: false,
    photoAfterInteriorUploaded: false,
    mainContractSigned: false,
    acceptanceActSigned: false,
    returnActSigned: false,
  };
}

export async function completeStage(rental: Rental): Promise<Rental> {
  await new Promise((r) => setTimeout(r, 800));

  const nextStage = getNextStage(rental.stage);
  if (!nextStage) return rental;

  return {
    ...rental,
    stage: nextStage,
    startedAt:
      nextStage === RentalStage.ACTIVE_RENTAL
        ? new Date().toISOString()
        : rental.startedAt,
  };
}

export async function completeRental(
  rental: Rental,
  rating: number,
  comment: string
): Promise<Rental> {
  await new Promise((r) => setTimeout(r, 800));
  return {
    ...rental,
    stage: RentalStage.RATING_AND_FINISH,
    finishedAt: new Date().toISOString(),
    rating,
    comment,
  };
}
