// Overview-фичи (адаптеры под UI):
//   - useInspectionOverview  — единый источник данных overview-страницы,
//     склеивает /overview + fleet-снимок.
//   - useInspectionState     — reexport из shared/state (single source).
export { useInspectionOverview } from "./model/use-inspection-overview";
export type {
  InspectionOverviewCar,
  InspectionOverviewCoords,
  InspectionOverviewLite,
  InspectionOverviewRenter,
} from "./model/use-inspection-overview";
export { useInspectionState } from "../shared/state";
