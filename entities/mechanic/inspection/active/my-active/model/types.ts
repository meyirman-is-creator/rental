/** Минимальный ответ `/api/v2/mechanic-inspections/my-active`. */
export interface MyActiveInspection {
  /** SID активного осмотра текущего механика. null — у механика его нет. */
  rentalId: string | null;
}
