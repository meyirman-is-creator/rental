// Единый источник правды по «публичному» статусу осмотра.
// Бэк V2 канонизирует все варианты в эти 4 значения через
// `inspection_public_status` (azv_motors_backend_v2/app/api_v2/
// mechanic_inspections/pipeline.py).
//
// До v3 бэк отдавал IN_USE из /state и IN_PROGRESS из /overview/list —
// теперь везде один и тот же статус. Модули list/flow/overview/detail
// ре-экспортируют этот тип под своими именами для читаемости, но фактически
// это один и тот же union.
export type InspectionPublicStatus =
  | "PENDING"
  | "IN_USE"
  | "COMPLETED"
  | "CANCELLED";
