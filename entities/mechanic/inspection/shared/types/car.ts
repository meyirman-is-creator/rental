// База «карточки машины» из V2 mechanic-inspection API (snake_case как
// в JSON бэка).
//
// Существует три раскладки:
//   - `MechanicInspectionCarBase` (list-эндпоинт) — минимум для карточки в
//     списке осмотров: имя, госномер, цвет, обложка.
//   - `MechanicInspectionDetailCar` (detail-эндпоинт) — база + техпаспорт
//     (year/vin/body_type) и полная галерея (photos).
//   - `InspectionOverviewCar` (overview-эндпоинт) — camelCase-версия для
//     UI /flow-страницы; живёт в overview/model/types.ts, потому что
//     передаётся уже через фронтовый адаптер и не пересекается по кейсу.
//
// list и detail хранятся в snake_case намеренно — они парсятся из
// сырого JSON без адаптера, и переименование ломает контракт с бэком.
export interface MechanicInspectionCarBase {
  id: string;
  name: string;
  plate_number: string | null;
  color: string | null;
  cover_photo: string | null;
}
