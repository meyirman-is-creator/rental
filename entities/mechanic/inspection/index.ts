export type {
  InspectionItem,
  InspectionPhoto,
  InspectionStatus,
} from "./model/types";
export {
  setInspections,
  setInspectionsConnected,
  setInspectionsLastUpdated,
} from "./model/inspections.slice";
export { default as inspectionsReducer } from "./model/inspections.slice";
export {
  selectInspections,
  selectInspectionsConnected,
} from "./model/inspections.selectors";
export { fetchInspections, fetchInspectionById } from "./api/get-inspections";
