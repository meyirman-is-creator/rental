// Публичный API энтити осмотров. Слои, выровненные с page-layers:
//   flow/      — pipeline для /mechanic/inspection/{id}/flow
//   overview/  — карточка для /mechanic/inspection/{id} (PENDING)
//   my-active/ — lite-endpoint /my-active (id активного осмотра)
//   control/   — пульт IN_USE (/route, /telemetry)
//   list/      — история: /mechanic/inspections и /mechanic/inspections/{id}
//                (плюс legacy redux-slice старых widget'ов).
//
// Импортируйте напрямую из подпапки, чтобы не тащить чужой слой
// (flow содержит redux-slice, его tree-shake'ить нельзя):
//
//   import { ... } from "@/entities/mechanic/inspection/flow";
//   import { ... } from "@/entities/mechanic/inspection/overview";
//   import { ... } from "@/entities/mechanic/inspection/list";
//
// Из shared доступно только то, что нужно вне domain'а — cookie-
// инвалидация me-кэша после действий flow.
export {
  invalidateMeCacheCookie,
  clearActiveInspectionCookie,
} from "./shared/lib/active-inspection-cookie";
