export type {
  RentalStatus,
  RentalNextStep,
  ChecklistCountEntry,
  ChecklistFlagEntry,
  RentalChecklist,
  RentalMoney,
  RentalState,
  ContractType,
  PhotoPhase,
  PhotoCategory,
  RentalType,
} from "./model/types";

export { default as clientRentV2Reducer } from "./model/rent.slice";
export {
  setRentState,
  setRentPending,
  setRentError,
  clearRent,
} from "./model/rent.slice";

export {
  useRentMutation,
  type RentMutationOptions,
  type RentMutationResult,
} from "./model/mutation";

export {
  parseRentError,
  type RentError,
  type RentErrorCode,
} from "./model/errors";

export {
  selectRentState,
  selectRentPending,
  selectRentError,
} from "./model/selectors";

export {
  getRentState,
  reserveRental,
  cancelRental,
  signRentContract,
  ackRentGuide,
  startRentalRide,
  startReturn,
  cancelReturn,
  extendRental,
  completeRental,
  uploadRentPhotos,
  type ReserveBody,
  v2Url,
  v2Base,
} from "./api";

export {
  STEP_ORDER,
  BEFORE_PHASE_STEPS,
  AFTER_PHASE_STEPS,
  BEFORE_STEPS,
  stepIndex,
  getPhaseSteps,
  stepHeaderKeys,
  stepProgress,
} from "./model/step-meta";
