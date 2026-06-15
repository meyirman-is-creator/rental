// «История осмотров» — слой entity, обслуживающий
//   /mechanic/inspections          (список + месяцы)
//   /mechanic/inspections/{id}     (детальная карточка прошедшего осмотра)
// плюс legacy redux-slice, используемый старыми widget'ами фильтров и
// month-stats.

// ─── List + Months (новый API v2) ──────────────────────────────────
export type {
  MechanicInspectionCar,
  MechanicInspectionListItem,
  MechanicInspectionMonthOption,
  MechanicInspectionMonthStats,
  MechanicInspectionStatus,
  MechanicInspectionsListResponse,
  MechanicInspectionsMonthsResponse,
} from "./model/types";
export { fetchMechanicInspectionsMonths } from "./api/get-mechanic-inspections-months";
export { fetchMechanicInspectionsList } from "./api/get-mechanic-inspections-list";
export { useMechanicInspectionsMonths } from "./hooks/use-mechanic-inspections-months";
export { useMechanicInspectionsList } from "./hooks/use-mechanic-inspections-list";

// ─── Detail (одна запись истории) ──────────────────────────────────
// Используется и `/mechanic/inspections/{id}` (история), и
// flow'ом для скачивания заполненного HTML договора.
export type {
  MechanicInspectionContractInfo,
  MechanicInspectionContractType,
  MechanicInspectionContracts,
  MechanicInspectionDetail,
  MechanicInspectionDetailCar,
  MechanicInspectionDetailClient,
  MechanicInspectionDetailPhotos,
  MechanicInspectionDetailRoutePreview,
  MechanicInspectionDetailTiming,
  MechanicInspectionRoute,
  MechanicInspectionRouteCoordinate,
  MechanicInspectionRouteDay,
  MechanicInspectionRouteSummary,
} from "./model/detail-types";
export { fetchMechanicInspectionDetail } from "./api/get-mechanic-inspection-detail";
export { fetchMechanicInspectionRoute } from "./api/get-mechanic-inspection-route";
export { downloadMechanicInspectionContract } from "./api/download-mechanic-inspection-contract";
export { useMechanicInspectionDetail } from "./hooks/use-mechanic-inspection-detail";
export { useMechanicInspectionRoute } from "./hooks/use-mechanic-inspection-route";

// ─── Legacy redux-slice ────────────────────────────────────────────
// Хранит результат `fetchInspections` для старых widget'ов
// `widgets/mechanic/inspections/list/{month-stats,filters}` и page-layer
// `page-layers/mechanic/inspections/detail`. Кандидат на удаление,
// когда эти widget'ы переедут на новый v2-API выше.
export type {
  InspectionItem,
  InspectionPhoto,
  InspectionStatus,
} from "./model/inspections-slice-types";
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
