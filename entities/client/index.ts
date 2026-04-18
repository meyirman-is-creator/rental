export { setCitizenKz } from "./api/client-api";

export { useVehiclesSubscription } from "./hooks/useVehiclesSubscription";
export {
  selectVehicles,
  selectVehiclesConnected,
  selectVehiclesLastUpdated,
} from "./model/selectors";
export {
  setSelectedCar,
  setSearchQuery,
  resetMapState,
  syncSelectedCar,
} from "./model/clientMapSlice";
export { selectSelectedCar, selectSearchQuery } from "./model/clientMapSelectors";
