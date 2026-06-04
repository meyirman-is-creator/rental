// types
export type {
  FleetVehicle,
  FleetInspection,
  FleetInspector,
  FleetRenter,
  FleetRentalProjection,
  FleetSnapshot,
  FleetGroup,
  FleetVehicleStatus,
  InspectionStatusRaw,
  ViewerRole,
  DirectionsProfile,
  DirectionsResult,
  NearestCandidate,
  RankedVehicle,
  NearestResult,
  RentalProjection,
  LastRental,
  StatusLabelKey,
  FleetDeliveryInfo,
  DeliveryCoordinates,
} from "./model/types";
export type {
  MechanicFleetIncomingMessage,
  MechanicFleetServerMessage,
  SocketStatus,
} from "./model/ws-types";

// slices (reducers + actions)
export {
  default as mechanicFleetReducer,
  setFleetSnapshot,
  setFleetConnected,
  setFleetLastUpdated,
  clearFleet,
} from "./model/fleet.slice";
export {
  default as selectedMechanicVehicleReducer,
  setSelectedMechanicVehicleId,
  clearSelectedMechanicVehicle,
} from "./model/selected-vehicle.slice";

// selectors
export {
  selectFleetVehicles,
  selectFleetVehicleById,
  selectFleetInspectionGroup,
  selectFleetDeliveryGroup,
  selectFleetRentalGroup,
  selectFleetFreeGroup,
  selectFleetTotal,
  selectFleetViewerRole,
  selectFleetIsConnected,
  selectFleetLastUpdated,
  selectFleetHasInspectionPending,
  selectFleetHasDelivery,
} from "./model/fleet.selectors";
export {
  selectSelectedMechanicVehicleId,
  selectSelectedMechanicVehicle,
} from "./model/selected-vehicle.selectors";

// api
export { fetchMechanicFleet } from "./api/get-fleet";
export { connectMechanicFleet } from "./api/fleet-socket";
export { getDirections } from "./api/get-directions";
export { getNearestVehicle } from "./api/get-nearest-vehicle";
export { checkCar, type CheckCarResult } from "./api/check-car";

// hooks
export { useMechanicFleet } from "./hooks/use-mechanic-fleet";
export { useFleetVehicle } from "./hooks/use-fleet-vehicle";
export { useDirections, type DirectionsState } from "./hooks/use-directions";

// lib
export {
  vehicleBucket,
  type VehicleBucket,
} from "./lib/vehicle-status-bucket";
export { BUCKET_PRIORITY } from "./lib/bucket-priority";
export {
  formatVehicleTitle,
  formatRenterFullName,
  formatFuelLevel,
  formatDeadlineTime,
} from "./lib/format-vehicle";
