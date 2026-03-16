import { RentalStage, type RentalPhase } from "./types";

export interface RentalStageConfig {
  stage: RentalStage;
  route: string;
  labelKey: string;
  phase: RentalPhase;
  canSkip?: boolean;
  requiresBalance?: boolean;
}

export const RENTAL_PIPELINE: RentalStageConfig[] = [
  {
    stage: RentalStage.BOOKING,
    route: "/client/before-rental/reserved",
    labelKey: "rental.stages.booking",
    phase: "before",
  },
  {
    stage: RentalStage.CONTRACT_SIGN,
    route: "/client/before-rental/contract-sign",
    labelKey: "rental.stages.contractSign",
    phase: "before",
  },
  {
    stage: RentalStage.SELFIE_AND_EXTERIOR_PHOTOS,
    route: "/client/before-rental/selfie-exterior",
    labelKey: "rental.stages.selfieExterior",
    phase: "before",
  },
  {
    stage: RentalStage.INTERIOR_PHOTOS,
    route: "/client/before-rental/interior-photos",
    labelKey: "rental.stages.interiorPhotos",
    phase: "before",
  },
  {
    stage: RentalStage.ACCEPTANCE_ACT_SIGN,
    route: "/client/before-rental/acceptance-act",
    labelKey: "rental.stages.acceptanceAct",
    phase: "before",
  },
  {
    stage: RentalStage.ACTIVE_RENTAL,
    route: "/client/active-rental",
    labelKey: "rental.stages.activeRental",
    phase: "active",
  },
  {
    stage: RentalStage.RETURN_SELFIE_AND_INTERIOR,
    route: "/client/after-rental/selfie-interior",
    labelKey: "rental.stages.returnSelfieInterior",
    phase: "after",
  },
  {
    stage: RentalStage.RETURN_EXTERIOR_PHOTOS,
    route: "/client/after-rental/exterior-photos",
    labelKey: "rental.stages.returnExterior",
    phase: "after",
  },
  {
    stage: RentalStage.RETURN_ACT_SIGN,
    route: "/client/after-rental/return-act",
    labelKey: "rental.stages.returnAct",
    phase: "after",
  },
  {
    stage: RentalStage.RATING_AND_FINISH,
    route: "/client/after-rental/finish",
    labelKey: "rental.stages.ratingAndFinish",
    phase: "after",
    requiresBalance: true,
  },
];
