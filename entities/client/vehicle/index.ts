export type {
  Car,
} from "./model/types";
export {
  CarStatus,
  CarBodyType,
  TransmissionType,
  CarAutoClass,
} from "./model/types";

export {
  setVehicles,
  mergeVehicles,
  setConnected,
  setLastUpdated,
} from "./model/vehicles.slice";
export { default as vehiclesReducer } from "./model/vehicles.slice";

export {
  selectVehicles,
  selectVehiclesConnected,
  selectVehiclesLastUpdated,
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
export { useVehiclesSubscription } from "./hooks/use-vehicles-subscription";
export { mapVehicleToCar } from "./lib/map-vehicle-to-car";
