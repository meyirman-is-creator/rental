export type {
  Car,
} from "./model/types";
export {
  CarStatus,
  CarBodyType,
  TransmissionType,
  CarAutoClass,
} from "./model/types";

export type {
  AppShowcaseCarPublicItem,
  AppShowcaseCarsPublicResponse,
  AppShowcaseChauffeurInfo,
  ShowcaseCarBase,
  ShowcaseLiveFields,
} from "./model/showcase-types";
export { EMPTY_CHAUFFEUR_INFO } from "./model/showcase-types";

export {
  carStatusBucket,
  BUCKET_PRIORITY,
} from "./lib/car-status-bucket";
export type { CarStatusBucket } from "./lib/car-status-bucket";

export { chauffeurMinPriceMinor } from "./lib/chauffeur-price";

export type {
  CarPosition,
  CarPositionsMessage,
  CarPositionsServerMessage,
  CarPositionsSocketStatus,
} from "./model/positions-ws-types";

export {
  setVehicles,
  mergeVehicles,
  setConnected,
  setLastUpdated,
  setShowcase,
  applyPositions,
  clearShowcaseLive,
  setCarSubscriptionState,
} from "./model/vehicles.slice";
export { default as vehiclesReducer } from "./model/vehicles.slice";

export {
  selectVehicles,
  selectVehiclesConnected,
  selectVehiclesLastUpdated,
  selectShowcaseVehicles,
  selectShowcaseOrderCount,
} from "./model/vehicles.selectors";

export {
  setSelectedCar,
  setSearchQuery,
  resetMapState,
  syncSelectedCar,
} from "./model/selected-vehicle.slice";
export { default as selectedVehicleReducer } from "./model/selected-vehicle.slice";

export {
  selectSelectedCar,
  selectSearchQuery,
} from "./model/selected-vehicle.selectors";

export { fetchAvailableVehicles } from "./api/get-available-vehicles";
export {
  fetchShowcaseCars,
  mapShowcaseItemToBase,
} from "./api/get-showcase-cars";
export { setCarSubscription } from "./api/set-car-subscription";
export type { CarSubscriptionResponse } from "./api/set-car-subscription";
export { connectCarPositions } from "./api/positions-socket";
export { useVehiclesSubscription } from "./hooks/use-vehicles-subscription";
export {
  useShowcaseWithPositions,
} from "./hooks/use-showcase-with-positions";
export type { ShowcasePhase } from "./hooks/use-showcase-with-positions";
export { mapVehicleToCar } from "./lib/map-vehicle-to-car";
