export enum RentalStage {
  BOOKING = "BOOKING",
  CONTRACT_SIGN = "CONTRACT_SIGN",
  SELFIE_AND_EXTERIOR_PHOTOS = "SELFIE_AND_EXTERIOR_PHOTOS",
  INTERIOR_PHOTOS = "INTERIOR_PHOTOS",
  ACCEPTANCE_ACT_SIGN = "ACCEPTANCE_ACT_SIGN",
  ACTIVE_RENTAL = "ACTIVE_RENTAL",
  RETURN_SELFIE_AND_INTERIOR = "RETURN_SELFIE_AND_INTERIOR",
  RETURN_EXTERIOR_PHOTOS = "RETURN_EXTERIOR_PHOTOS",
  RETURN_ACT_SIGN = "RETURN_ACT_SIGN",
  RATING_AND_FINISH = "RATING_AND_FINISH",
}

export type RentalPhase = "before" | "active" | "after";

/** Выбранный на карте тариф (минутный / часовой / суточный). */
export type RentalTariffType = "minute" | "hour" | "day";

export type RentalOrigin = "direct" | "delivery";

export interface RentalContext {
  origin: RentalOrigin;
  deliveryOrderId?: string;
  entryPoint?: "map" | "list" | "delivery" | "deeplink";
}

export interface Rental {
  id: string;
  carId: string;
  userId: string;
  status: string;
  stage: RentalStage;
  context: RentalContext;
  /** Тариф, выбранный при бронировании с карты. */
  selectedTariff?: RentalTariffType;
  startedAt: string | null;
  finishedAt: string | null;
  totalPrice: number | null;
  balance: number;
  rating: number | null;
  comment: string | null;
  photoBeforeSelfieUploaded: boolean;
  photoBeforeCarUploaded: boolean;
  photoBeforeInteriorUploaded: boolean;
  photoAfterSelfieUploaded: boolean;
  photoAfterCarUploaded: boolean;
  photoAfterInteriorUploaded: boolean;
  mainContractSigned: boolean;
  acceptanceActSigned: boolean;
  returnActSigned: boolean;
}
