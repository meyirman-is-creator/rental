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
  startReturn,
  extendRental,
  completeRental,
  uploadRentPhotos,
  type ReserveBody,
  v2Url,
  v2Base,
} from "./api";
