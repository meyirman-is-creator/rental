// active-features overview-страницы. Сейчас остался только дубль
// `useInspectionState` (см. ./state) — он нужен на случай live-refetch'а
// после действий из flow. Клиент `/my-active` переехал в
// `entities/mechanic/inspection/active/my-active` (это data-fetch, место в
// entities).
export { useInspectionState } from "./state/hooks/use-inspection-state";
