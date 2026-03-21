const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

const clientApi: typeof import("./api/client-api") = USE_MOCK
  ? require("./api/client-api.mock")
  : require("./api/client-api");

export const setCitizenKz = clientApi.setCitizenKz;

export { useVehiclesSubscription } from "./hooks/useVehiclesSubscription";
export {
  selectVehicles,
  selectVehiclesConnected,
  selectVehiclesLastUpdated,
} from "./model/selectors";
