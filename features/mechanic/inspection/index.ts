// Inspection-фичи разделены на два неперекрывающихся набора:
//   - flow/   — фичи пошагового pipeline (`/mechanic/inspection/{id}/flow`):
//               подписи, фото-загрузка, start/complete/cancel, команды.
//   - active/ — фичи overview-страницы (`/mechanic/inspection/{id}`):
//               пока только дубль `useInspectionState`.
//
// Обе ветки хранят данные в одном и том же redux-слайсе
// `entities/mechanic/inspection/flow`, поэтому дубли селекторов/мутаций
// не приводят к рассинхрону — это просто две независимые обёртки.
export * from "./flow";
