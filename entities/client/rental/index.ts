export { default as rentalReducer } from "./model/rentalSlice";
export {
  setRental,
  setRentalStage,
  clearRental,
  setRentalLoading,
  setRentalError,
} from "./model/rentalSlice";
export {
  selectRental,
  selectRentalStage,
  selectRentalLoading,
  selectRentalError,
  selectRentalBalance,
  selectRentalCarId,
  selectRentalSelectedTariff,
} from "./model/selectors";
export { RentalStage } from "./model/types";
export type { Rental, RentalPhase, RentalTariffType } from "./model/types";
export { RENTAL_PIPELINE } from "./model/rental-pipeline";
export type { RentalStageConfig } from "./model/rental-pipeline";
export {
  getRouteForStage,
  getNextStage,
  getPrevStage,
  getStageIndex,
  getTotalStages,
  getProgressPercent,
  getStageConfig,
  getStagesInPhase,
  getStageIndexInPhase,
  getTotalStagesInPhase,
} from "./lib/getStageNavigation";
export { useRentalNavigation } from "./hooks/useRentalNavigation";
export { useRentalGuard } from "./hooks/useRentalGuard";
export { createMockRental, completeStage } from "./api/rental-api";
